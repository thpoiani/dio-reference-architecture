package io.dio.pedidos.infra.http.dto.requests;

public record CriarPedidoRequest(String produtoId) {

  public CriarPedidoRequest {
    if (produtoId == null || produtoId.isBlank()) {
      throw new IllegalArgumentException("produtoId é obrigatório");
    }
  }
}
