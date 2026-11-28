package io.dio.pedidos.domain;

public record SolicitacaoAutorizacao(String pedidoId, String valor, String moeda, String token) {}
