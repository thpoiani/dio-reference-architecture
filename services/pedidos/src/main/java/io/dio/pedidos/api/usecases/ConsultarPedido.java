package io.dio.pedidos.api.usecases;

import io.dio.pedidos.api.dtos.inputs.ConsultarPedidoInput;
import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.api.mappers.PedidoOutputMapper;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;

public class ConsultarPedido {

  private final PedidoRepository repository;

  public ConsultarPedido(PedidoRepository repository) {
    this.repository = repository;
  }

  public PedidoOutput execute(ConsultarPedidoInput input) {
    Pedido pedido =
        repository
            .findById(input.id())
            .orElseThrow(() -> new PedidoNaoEncontrado(input.id()));
    return PedidoOutputMapper.toOutput(pedido);
  }
}
