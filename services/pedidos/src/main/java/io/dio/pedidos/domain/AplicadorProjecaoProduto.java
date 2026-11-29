package io.dio.pedidos.domain;

import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.Optional;

/** Aplica fatos do catálogo à projeção local sem reverter estado mais recente. */
public class AplicadorProjecaoProduto {

  public Optional<ProdutoProjetado> aplicar(
      Optional<ProdutoProjetado> atual, AtualizacaoProdutoProjetado atualizacao) {
    if (atualizacao.produtoId() == null || atualizacao.produtoId().isBlank()) {
      return Optional.empty();
    }
    var ocorridoEm = instante(atualizacao.ocorridoEm());
    if (ocorridoEm == null) {
      return Optional.empty();
    }
    if (atual.isPresent()) {
      var anterior = instante(atual.get().ocorridoEm());
      if (anterior != null && !ocorridoEm.isAfter(anterior)) {
        return Optional.empty();
      }
    }
    if (atualizacao.fato() == FatoProdutoProjetado.CRIADO) {
      if (atualizacao.nome() == null || atualizacao.disponivel() == null) {
        return Optional.empty();
      }
      return Optional.of(
          new ProdutoProjetado(
              atualizacao.produtoId(),
              atualizacao.nome(),
              atualizacao.disponivel(),
              atualizacao.categoriaId(),
              atualizacao.ocorridoEm()));
    }
    return atual.map(
        anterior ->
            mesclar(
                anterior,
                atualizacao.nome(),
                atualizacao.disponivel(),
                atualizacao.categoriaId(),
                atualizacao.ocorridoEm()));
  }

  private static ProdutoProjetado mesclar(
      ProdutoProjetado anterior,
      String nome,
      Boolean disponivel,
      String categoriaId,
      String ocorridoEm) {
    return new ProdutoProjetado(
        anterior.produtoId(),
        nome != null ? nome : anterior.nome(),
        disponivel != null ? disponivel : anterior.disponivel(),
        categoriaId != null ? categoriaId : anterior.categoriaId(),
        ocorridoEm);
  }

  private static Instant instante(String valor) {
    if (valor == null) {
      return null;
    }
    try {
      return Instant.parse(valor);
    } catch (DateTimeParseException ex) {
      return null;
    }
  }
}
