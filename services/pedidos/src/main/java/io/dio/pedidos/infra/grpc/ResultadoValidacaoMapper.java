package io.dio.pedidos.infra.grpc;

import catalogo.validacao.v1.Validacao;
import io.dio.pedidos.domain.ResultadoValidacao;
import io.grpc.StatusRuntimeException;

public final class ResultadoValidacaoMapper {

  private ResultadoValidacaoMapper() {}

  public static ResultadoValidacao from(Validacao.ValidarProdutoResponse response) {
    return response.getDisponivel()
        ? ResultadoValidacao.ACCEPTED
        : ResultadoValidacao.REJECTED;
  }

  public static ResultadoValidacao from(StatusRuntimeException ex) {
    return switch (ex.getStatus().getCode()) {
      case NOT_FOUND -> ResultadoValidacao.MISSING_REFERENCE;
      case FAILED_PRECONDITION -> ResultadoValidacao.REJECTED;
      case UNAVAILABLE, DEADLINE_EXCEEDED -> ResultadoValidacao.DEPENDENCY_UNAVAILABLE;
      default -> throw ex;
    };
  }
}
