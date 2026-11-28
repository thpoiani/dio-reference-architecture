package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.EstadoPedido;

public class PagamentoIndisponivel extends RuntimeException {

  private final EstadoPedido estado;

  public PagamentoIndisponivel(EstadoPedido estado) {
    super("pagamento indisponível");
    this.estado = estado;
  }

  public EstadoPedido estado() {
    return estado;
  }
}
