package io.dio.pedidos.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class PedidoTest {

  @Test
  void transicaoDeCriadoParaValidadoECancelado() {
    Pedido pedido = Pedido.criar("ped-01", "prod-01");

    assertEquals(EstadoPedido.VALIDATED, pedido.transitionTo(EstadoPedido.VALIDATED).estado());
    assertEquals(EstadoPedido.CANCELLED, pedido.transitionTo(EstadoPedido.CANCELLED).estado());
  }

  @Test
  void estadoFinalNaoPodeSerPulado() {
    Pedido pedido = Pedido.criar("ped-01", "prod-01");

    assertThrows(InvalidTransition.class, () -> pedido.transitionTo(EstadoPedido.COMPLETED));
  }
}
