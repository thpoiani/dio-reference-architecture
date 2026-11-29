package io.dio.pedidos.domain;

import java.util.Optional;

/** Valida a referência pela projeção local, sem consultar o catálogo. */
public class ProjecaoReferenciaValidator implements ReferenciaValidator {

  private final ProdutoProjetadoRepository repositorio;

  public ProjecaoReferenciaValidator(ProdutoProjetadoRepository repositorio) {
    this.repositorio = repositorio;
  }

  @Override
  public ResultadoValidacao validar(String referencia) {
    Optional<ProdutoProjetado> produto;
    try {
      produto = repositorio.buscar(referencia);
    } catch (RuntimeException ex) {
      return ResultadoValidacao.DEPENDENCY_UNAVAILABLE;
    }
    return produto
        .map((p) -> p.disponivel() ? ResultadoValidacao.ACCEPTED : ResultadoValidacao.REJECTED)
        .orElse(ResultadoValidacao.MISSING_REFERENCE);
  }
}
