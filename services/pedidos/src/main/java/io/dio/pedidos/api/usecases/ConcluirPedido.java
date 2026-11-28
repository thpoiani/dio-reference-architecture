package io.dio.pedidos.api.usecases;

import io.dio.pedidos.api.dtos.inputs.ValidarPedidoInput;
import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.api.mappers.PedidoOutputMapper;
import io.dio.pedidos.domain.EstadoPedido;

/** Orquestra validação e autorização sem expor tokens ou detalhes de transporte na borda. */
public class ConcluirPedido {

  private final ValidarPedido validar;
  private final AutorizarPedido autorizar;

  public ConcluirPedido(ValidarPedido validar, AutorizarPedido autorizar) {
    this.validar = validar;
    this.autorizar = autorizar;
  }

  public PedidoOutput execute(String id, String token) {
    PedidoOutput validado = validar.execute(new ValidarPedidoInput(id));
    if (validado.estado() != EstadoPedido.VALIDATED) {
      return validado;
    }
    return PedidoOutputMapper.toOutput(autorizar.execute(id, token));
  }
}
