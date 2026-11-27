package io.dio.pedidos.domain;

public class InvalidTransition extends RuntimeException {

  public InvalidTransition(EstadoPedido atual, EstadoPedido pretendido) {
    super("Transição inválida: " + atual + " -> " + pretendido);
  }
}
