package io.dio.pedidos.api.usecases;

import io.dio.pedidos.api.dtos.inputs.ValidarPedidoInput;
import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.api.mappers.PedidoOutputMapper;
import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.NotificadorEstadoPedido;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;
import io.dio.pedidos.domain.ReferenciaValidator;
import io.dio.pedidos.domain.ResultadoValidacao;

public class ValidarPedido {

  private final PedidoRepository repository;
  private final ReferenciaValidator validator;
  private final NotificadorEstadoPedido notificador;

  public ValidarPedido(
      PedidoRepository repository,
      ReferenciaValidator validator,
      NotificadorEstadoPedido notificador) {
    this.repository = repository;
    this.validator = validator;
    this.notificador = notificador;
  }

  public PedidoOutput execute(ValidarPedidoInput input) {
    Pedido pedido =
        repository
            .findById(input.id())
            .orElseThrow(() -> new PedidoNaoEncontrado(input.id()));
    if (pedido.estado() != EstadoPedido.CREATED) {
      return PedidoOutputMapper.toOutput(pedido);
    }

    ResultadoValidacao resultado = validator.validar(pedido.referencia());

    Pedido atualizado =
        switch (resultado) {
          case ACCEPTED -> pedido.transitionTo(EstadoPedido.VALIDATED);
          case REJECTED, MISSING_REFERENCE -> pedido.transitionTo(EstadoPedido.CANCELLED);
          case DEPENDENCY_UNAVAILABLE -> throw new ValidacaoIndisponivel(pedido.estado());
        };

    repository.save(atualizado);
    notificador.notificar(atualizado);
    return PedidoOutputMapper.toOutput(atualizado);
  }
}
