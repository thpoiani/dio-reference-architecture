package io.dio.pedidos.infra.http;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.Pedido;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class EventoEstadoPedidoTest {

  @Test
  void estadoAtualNaoExpõePagamentoAntesDoDesfecho() {
    EventoEstadoPedido evento = EventoEstadoPedido.para(Pedido.criar("ped-01", "prod-01"));

    assertEquals("ped-01", evento.pedidoId());
    assertEquals("Criado", evento.estado());
    assertNull(evento.pagamentoId());
  }

  @Test
  void desfechoTerminalLevaSomenteIdentificadorEstadoEPagamento() {
    Pedido concluido =
        Pedido.criar("ped-01", "prod-01")
            .transitionTo(EstadoPedido.VALIDATED)
            .transitionTo(EstadoPedido.COMPLETED, "pag-01");

    EventoEstadoPedido evento = EventoEstadoPedido.para(concluido);

    assertEquals("ped-01", evento.pedidoId());
    assertEquals("Concluído", evento.estado());
    assertEquals("pag-01", evento.pagamentoId());
    assertEquals(
        List.of("pedidoId", "estado", "pagamentoId"),
        Arrays.stream(evento.getClass().getRecordComponents())
            .map(componente -> componente.getName())
            .toList());
  }
}
