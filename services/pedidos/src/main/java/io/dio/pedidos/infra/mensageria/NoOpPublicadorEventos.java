package io.dio.pedidos.infra.mensageria;

import io.dio.pedidos.domain.EventoPedido;
import io.dio.pedidos.domain.PublicadorEventos;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("!mensageria")
public class NoOpPublicadorEventos implements PublicadorEventos {

  @Override
  public void publicar(EventoPedido evento) {
    // O caminho básico do laboratório não depende do Kafka (ticket 03).
  }
}
