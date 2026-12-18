package io.dio.pedidos.infra.mensageria;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.dio.pedidos.domain.EventoPedido;
import io.dio.pedidos.domain.PublicadorEventos;
import java.util.UUID;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@Profile("mensageria")
public class KafkaPublicadorEventos implements PublicadorEventos {

  private static final Logger LOG = LoggerFactory.getLogger(KafkaPublicadorEventos.class);
  private static final int PRAZO_SEGUNDOS = 2;

  private final KafkaTemplate<String, String> kafkaTemplate;
  private final ObjectMapper objectMapper;
  private final String topico;

  public KafkaPublicadorEventos(
      KafkaTemplate<String, String> kafkaTemplate,
      ObjectMapper objectMapper,
      @Value("${pedidos.eventos.topico:dio.pedidos.v1}") String topico) {
    this.kafkaTemplate = kafkaTemplate;
    this.objectMapper = objectMapper;
    this.topico = topico;
  }

  @Override
  public void publicar(EventoPedido evento) {
    var envelope = EventoPedidoCloudEventsMapper.toEnvelope(evento, UUID.randomUUID().toString());
    try {
      var json = objectMapper.writeValueAsString(envelope);
      kafkaTemplate.send(topico, json).get(PRAZO_SEGUNDOS, TimeUnit.SECONDS);
      LOG.info(
          "pedido.evento_publicado topico={} pedidoId={} fato={}",
          topico,
          evento.pedidoId(),
          evento.fato());
    } catch (InterruptedException ex) {
      Thread.currentThread().interrupt();
      LOG.error("pedido.evento_publicacao_interrompida pedidoId={}", evento.pedidoId(), ex);
      throw new IllegalStateException("Publicação de evento interrompida", ex);
    } catch (ExecutionException | TimeoutException | java.io.IOException ex) {
      LOG.error("pedido.evento_publicacao_falhou pedidoId={} topico={}", evento.pedidoId(), topico, ex);
      throw new IllegalStateException("Kafka indisponível para publicação de evento", ex);
    }
  }
}
