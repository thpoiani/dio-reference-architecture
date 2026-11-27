package io.dio.pedidos.api.usecases;

public class PedidoNaoEncontrado extends RuntimeException {

  public PedidoNaoEncontrado(String id) {
    super("Pedido " + id + " não encontrado");
  }
}
