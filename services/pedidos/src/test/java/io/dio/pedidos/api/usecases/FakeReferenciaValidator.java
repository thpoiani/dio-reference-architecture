package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.ResultadoValidacao;
import io.dio.pedidos.domain.ReferenciaValidator;

class FakeReferenciaValidator implements ReferenciaValidator {

  private final ResultadoValidacao resultado;
  private int chamadas;

  FakeReferenciaValidator(ResultadoValidacao resultado) {
    this.resultado = resultado;
  }

  @Override
  public ResultadoValidacao validar(String referencia) {
    chamadas++;
    return resultado;
  }

  int chamadas() {
    return chamadas;
  }
}
