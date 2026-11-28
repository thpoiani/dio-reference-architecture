package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.Autorizacao;
import io.dio.pedidos.domain.AutorizacaoPagamentos;
import io.dio.pedidos.domain.ResultadoAutorizacao;
import io.dio.pedidos.domain.SolicitacaoAutorizacao;

class FakeAutorizacaoPagamentos implements AutorizacaoPagamentos {

  private final ResultadoAutorizacao resultado;
  private int chamadas;
  private SolicitacaoAutorizacao ultimaSolicitacao;

  FakeAutorizacaoPagamentos(ResultadoAutorizacao resultado) {
    this.resultado = resultado;
  }

  @Override
  public Autorizacao autorizar(SolicitacaoAutorizacao solicitacao) {
    chamadas++;
    ultimaSolicitacao = solicitacao;
    return new Autorizacao(resultado, "pag-1");
  }

  int chamadas() {
    return chamadas;
  }

  SolicitacaoAutorizacao ultimaSolicitacao() {
    return ultimaSolicitacao;
  }
}
