package io.dio.pedidos.domain;

import java.time.Instant;

public record Pedido(
    String id, String referencia, EstadoPedido estado, Instant criadoEm, String pagamentoId) {

  public static Pedido criar(String id, String referencia) {
    return new Pedido(id, referencia, EstadoPedido.CREATED, Instant.now(), null);
  }

  public Pedido transitionTo(EstadoPedido novoEstado) {
    return transitionTo(novoEstado, pagamentoId);
  }

  public Pedido transitionTo(EstadoPedido novoEstado, String pagamentoId) {
    if (!podeTransicionar(novoEstado)) {
      throw new InvalidTransition(estado, novoEstado);
    }
    return new Pedido(id, referencia, novoEstado, criadoEm, pagamentoId);
  }

  private boolean podeTransicionar(EstadoPedido novoEstado) {
    return switch (estado) {
      case CREATED -> novoEstado == EstadoPedido.VALIDATED || novoEstado == EstadoPedido.CANCELLED;
      case VALIDATED ->
          novoEstado == EstadoPedido.COMPLETED || novoEstado == EstadoPedido.CANCELLED;
      case COMPLETED, CANCELLED -> false;
    };
  }
}
