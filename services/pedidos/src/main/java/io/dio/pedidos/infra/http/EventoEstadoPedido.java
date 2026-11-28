package io.dio.pedidos.infra.http;

import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.infra.mappers.EstadoPedidoMapper;

/** Payload do stream: só identificação, estado e pagamento no desfecho. */
public record EventoEstadoPedido(String pedidoId, String estado, String pagamentoId) {

  public static EventoEstadoPedido para(Pedido pedido) {
    return new EventoEstadoPedido(
        pedido.id(), EstadoPedidoMapper.toLabel(pedido.estado()), pedido.pagamentoId());
  }
}
