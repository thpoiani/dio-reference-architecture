package io.dio.pedidos.infra.mappers;

import io.dio.pedidos.domain.EstadoPedido;

public final class EstadoPedidoMapper {

  private EstadoPedidoMapper() {}

  public static String toLabel(EstadoPedido estado) {
    return switch (estado) {
      case CREATED -> "Criado";
      case VALIDATED -> "Validado";
      case COMPLETED -> "Concluído";
      case CANCELLED -> "Cancelado";
    };
  }
}
