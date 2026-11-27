package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.EstadoPedido;

public class PublicacaoIndisponivel extends RuntimeException {

  private final EstadoPedido estado;

  public PublicacaoIndisponivel(EstadoPedido estado, Throwable cause) {
    super("Publicação de evento indisponível", cause);
    this.estado = estado;
  }

  public EstadoPedido estado() {
    return estado;
  }
}
