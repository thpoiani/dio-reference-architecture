package io.dio.pedidos.domain;

/** Cópia local e somente leitura do Produto, limitada ao que a validação precisa. */
public record ProdutoProjetado(
    String produtoId,
    String nome,
    boolean disponivel,
    String categoriaId,
    String ocorridoEm) {}
