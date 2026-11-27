package io.dio.pedidos.infra.http.mappers;

import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.infra.http.dto.responses.PedidoResponse;
import io.dio.pedidos.infra.mappers.EstadoPedidoMapper;

public final class PedidoHttpMapper {

  private PedidoHttpMapper() {}

  public static PedidoResponse toResponse(PedidoOutput output) {
    return new PedidoResponse(output.id(), output.produtoId(), toEstado(output.estado()));
  }

  public static String toEstado(EstadoPedido estado) {
    return EstadoPedidoMapper.toLabel(estado);
  }
}
