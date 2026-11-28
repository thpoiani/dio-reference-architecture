package io.dio.pedidos.domain;

public record Autorizacao(ResultadoAutorizacao resultado, String pagamentoId) {

  public static Autorizacao indisponivel() {
    return new Autorizacao(ResultadoAutorizacao.INDISPONIVEL, null);
  }
}
