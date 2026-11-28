package io.dio.pedidos.domain;

public interface AutorizacaoPagamentos {
  Autorizacao autorizar(SolicitacaoAutorizacao solicitacao);
}
