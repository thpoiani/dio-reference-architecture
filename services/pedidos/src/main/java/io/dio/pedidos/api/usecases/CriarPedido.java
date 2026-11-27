package io.dio.pedidos.api.usecases;

import io.dio.pedidos.api.dtos.inputs.CriarPedidoInput;
import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.api.mappers.PedidoOutputMapper;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;
import java.util.function.Supplier;

public class CriarPedido {

  private final PedidoRepository repository;
  private final Supplier<String> ids;

  public CriarPedido(PedidoRepository repository, Supplier<String> ids) {
    this.repository = repository;
    this.ids = ids;
  }

  public PedidoOutput execute(CriarPedidoInput input) {
    Pedido pedido = Pedido.criar(ids.get(), input.produtoId());
    repository.save(pedido);
    return PedidoOutputMapper.toOutput(pedido);
  }
}
