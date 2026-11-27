package io.dio.pedidos.api.usecases;

import io.dio.pedidos.api.dtos.inputs.CriarPedidoInput;
import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.api.mappers.PedidoOutputMapper;
import io.dio.pedidos.domain.EventoPedido;
import io.dio.pedidos.domain.FatoPedido;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;
import io.dio.pedidos.domain.PublicadorEventos;
import java.util.function.Supplier;

public class CriarPedido {

  private final PedidoRepository repository;
  private final Supplier<String> ids;
  private final PublicadorEventos publicador;

  public CriarPedido(
      PedidoRepository repository, Supplier<String> ids, PublicadorEventos publicador) {
    this.repository = repository;
    this.ids = ids;
    this.publicador = publicador;
  }

  public PedidoOutput execute(CriarPedidoInput input) {
    Pedido pedido = Pedido.criar(ids.get(), input.produtoId());
    repository.save(pedido);

    var evento =
        new EventoPedido(
            FatoPedido.PEDIDO_CRIADO,
            pedido.id(),
            pedido.referencia(),
            pedido.estado(),
            pedido.criadoEm());
    try {
      publicador.publicar(evento);
    } catch (RuntimeException ex) {
      throw new PublicacaoIndisponivel(pedido.estado(), ex);
    }

    return PedidoOutputMapper.toOutput(pedido);
  }
}
