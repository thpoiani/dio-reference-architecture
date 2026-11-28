package io.dio.pedidos.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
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

  @Test
  void validadoPodeConcluirOuCancelarComIdentificadorDoPagamento() {
    Pedido validado = Pedido.criar("ped-01", "prod-01").transitionTo(EstadoPedido.VALIDATED);

    Pedido concluido = validado.transitionTo(EstadoPedido.COMPLETED, "pag-01");
    Pedido cancelado = validado.transitionTo(EstadoPedido.CANCELLED, "pag-02");

    assertEquals("pag-01", concluido.pagamentoId());
    assertEquals("pag-02", cancelado.pagamentoId());
    assertNull(validado.pagamentoId());
  }

  @Test
  void estadoTerminalNaoAceitaNovaTransicao() {
    Pedido concluido =
        Pedido.criar("ped-01", "prod-01")
            .transitionTo(EstadoPedido.VALIDATED)
            .transitionTo(EstadoPedido.COMPLETED, "pag-01");

    assertThrows(
        InvalidTransition.class, () -> concluido.transitionTo(EstadoPedido.CANCELLED, "pag-02"));
  }
}
