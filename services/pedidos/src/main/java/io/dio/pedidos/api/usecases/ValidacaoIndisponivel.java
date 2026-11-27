package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.EstadoPedido;

public class ValidacaoIndisponivel extends RuntimeException {

  private final EstadoPedido estado;

  public ValidacaoIndisponivel(EstadoPedido estado) {
    super("Validação indisponível");
    this.estado = estado;
  }

  public EstadoPedido estado() {
    return estado;
  }
}
