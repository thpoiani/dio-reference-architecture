package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.NotificadorEstadoPedido;
import io.dio.pedidos.domain.Pedido;
import java.util.ArrayList;
import java.util.List;

class FakeNotificadorEstadoPedido implements NotificadorEstadoPedido {

  private final List<Pedido> notificados = new ArrayList<>();

  @Override
  public void notificar(Pedido pedido) {
    notificados.add(pedido);
  }

  List<Pedido> notificados() {
    return List.copyOf(notificados);
  }
}
