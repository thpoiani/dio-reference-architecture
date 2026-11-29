package io.dio.pedidos.domain;

/** Tradução do fato do catálogo para os campos que a projeção de pedidos entende. */
public record AtualizacaoProdutoProjetado(
    FatoProdutoProjetado fato,
    String produtoId,
    String nome,
    Boolean disponivel,
    String categoriaId,
    String ocorridoEm) {}
