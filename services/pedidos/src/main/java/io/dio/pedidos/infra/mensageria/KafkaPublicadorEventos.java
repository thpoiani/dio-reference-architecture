package io.dio.pedidos.infra.mensageria;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.dio.pedidos.domain.EventoPedido;
import io.dio.pedidos.domain.PublicadorEventos;
import java.util.UUID;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@Profile("mensageria")
public class KafkaPublicadorEventos implements PublicadorEventos {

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
    } catch (InterruptedException ex) {
      Thread.currentThread().interrupt();
      throw new IllegalStateException("Publicação de evento interrompida", ex);
    } catch (ExecutionException | TimeoutException | java.io.IOException ex) {
      throw new IllegalStateException("Kafka indisponível para publicação de evento", ex);
    }
  }
}
