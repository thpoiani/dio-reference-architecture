package io.dio.pedidos.infra.http.mappers;

import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.infra.http.dto.responses.PedidoResponse;

public final class PedidoHttpMapper {

  private PedidoHttpMapper() {}

  public static PedidoResponse toResponse(PedidoOutput output) {
    return new PedidoResponse(output.id(), output.produtoId(), descricao(output.estado()));
  }

  private static String descricao(EstadoPedido estado) {
    return switch (estado) {
      case CREATED -> "Criado";
      case VALIDATED -> "Validado";
      case COMPLETED -> "Concluído";
      case CANCELLED -> "Cancelado";
    };
  }
}
