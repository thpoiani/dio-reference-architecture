package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.EventoPedido;
import io.dio.pedidos.domain.PublicadorEventos;
import java.util.ArrayList;
import java.util.List;

class FakePublicadorEventos implements PublicadorEventos {

  private final List<EventoPedido> eventos = new ArrayList<>();
  private boolean falhar;

  @Override
  public void publicar(EventoPedido evento) {
    if (falhar) {
      throw new IllegalStateException("Kafka indisponível");
    }
    eventos.add(evento);
  }

  void falhar() {
    this.falhar = true;
  }

  List<EventoPedido> eventos() {
    return List.copyOf(eventos);
  }
}
