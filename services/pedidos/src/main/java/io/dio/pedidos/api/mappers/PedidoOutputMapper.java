package io.dio.pedidos.api.mappers;

import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.domain.Pedido;

public final class PedidoOutputMapper {

  private PedidoOutputMapper() {}

  public static PedidoOutput toOutput(Pedido pedido) {
    return new PedidoOutput(pedido.id(), pedido.referencia(), pedido.estado());
  }
}
