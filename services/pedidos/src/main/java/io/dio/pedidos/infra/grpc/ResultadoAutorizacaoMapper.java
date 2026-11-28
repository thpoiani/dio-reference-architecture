package io.dio.pedidos.infra.grpc;

import io.dio.pedidos.domain.ResultadoAutorizacao;

public final class ResultadoAutorizacaoMapper {

  private ResultadoAutorizacaoMapper() {}

  public static ResultadoAutorizacao from(String resultado) {
    return switch (resultado) {
      case "aprovado" -> ResultadoAutorizacao.APROVADO;
      case "falhado" -> ResultadoAutorizacao.FALHADO;
      default -> throw new IllegalArgumentException(
          "resultado de autorização desconhecido: " + resultado);
    };
  }
}
