package io.dio.pedidos.infra.grpc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

import catalogo.validacao.v1.Validacao;
import io.dio.pedidos.domain.ResultadoValidacao;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import org.junit.jupiter.api.Test;

class ResultadoValidacaoMapperTest {

  @Test
  void respostaDisponivelViraAceita() {
    var response = Validacao.ValidarProdutoResponse.newBuilder().setDisponivel(true).build();

    assertEquals(ResultadoValidacao.ACCEPTED, ResultadoValidacaoMapper.from(response));
  }

  @Test
  void respostaIndisponivelViraRecusada() {
    var response = Validacao.ValidarProdutoResponse.newBuilder().setDisponivel(false).build();

    assertEquals(ResultadoValidacao.REJECTED, ResultadoValidacaoMapper.from(response));
  }

  @Test
  void statusConhecidosSaoTraduzidosParaTermosDePedidos() {
    assertEquals(
        ResultadoValidacao.MISSING_REFERENCE,
        ResultadoValidacaoMapper.from(new StatusRuntimeException(Status.NOT_FOUND)));
    assertEquals(
        ResultadoValidacao.REJECTED,
        ResultadoValidacaoMapper.from(new StatusRuntimeException(Status.FAILED_PRECONDITION)));
    assertEquals(
        ResultadoValidacao.DEPENDENCY_UNAVAILABLE,
        ResultadoValidacaoMapper.from(new StatusRuntimeException(Status.UNAVAILABLE)));
    assertEquals(
        ResultadoValidacao.DEPENDENCY_UNAVAILABLE,
        ResultadoValidacaoMapper.from(new StatusRuntimeException(Status.DEADLINE_EXCEEDED)));
  }

  @Test
  void statusForaDoContratoNaoEhTraduzido() {
    var ex = new StatusRuntimeException(Status.INTERNAL);

    assertSame(ex, assertThrows(StatusRuntimeException.class, () -> ResultadoValidacaoMapper.from(ex)));
  }
}
