package io.dio.pedidos.infra.grpc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import io.dio.pedidos.domain.ResultadoAutorizacao;
import org.junit.jupiter.api.Test;

class ResultadoAutorizacaoMapperTest {

  @Test
  void resultadoAprovadoViraAprovado() {
    assertEquals(ResultadoAutorizacao.APROVADO, ResultadoAutorizacaoMapper.from("aprovado"));
  }

  @Test
  void resultadoFalhadoViraFalhado() {
    assertEquals(ResultadoAutorizacao.FALHADO, ResultadoAutorizacaoMapper.from("falhado"));
  }

  @Test
  void resultadoForaDoContratoNaoViraIndisponivel() {
    assertThrows(
        IllegalArgumentException.class,
        () -> ResultadoAutorizacaoMapper.from("desconhecido"));
  }
}
