package io.dio.pedidos.domain;

import java.time.Instant;

public record Pedido(String id, String referencia, EstadoPedido estado, Instant criadoEm) {

  public static Pedido criar(String id, String referencia) {
    return new Pedido(id, referencia, EstadoPedido.CREATED, Instant.now());
  }

  public Pedido transitionTo(EstadoPedido novoEstado) {
    if (!podeTransicionar(novoEstado)) {
      throw new InvalidTransition(estado, novoEstado);
    }
    return new Pedido(id, referencia, novoEstado, criadoEm);
  }

  private boolean podeTransicionar(EstadoPedido novoEstado) {
    return switch (estado) {
      case CREATED -> novoEstado == EstadoPedido.VALIDATED || novoEstado == EstadoPedido.CANCELLED;
      case VALIDATED -> novoEstado == EstadoPedido.COMPLETED;
      case COMPLETED, CANCELLED -> false;
    };
  }
}
