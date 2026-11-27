package io.dio.pedidos.domain;

public enum FatoPedido {
  PEDIDO_CRIADO("pedido-criado");

  private final String valor;

  FatoPedido(String valor) {
    this.valor = valor;
  }

  public String valor() {
    return valor;
  }
}
