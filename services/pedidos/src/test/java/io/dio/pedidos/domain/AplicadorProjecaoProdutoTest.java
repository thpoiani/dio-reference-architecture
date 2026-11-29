package io.dio.pedidos.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Optional;
import org.junit.jupiter.api.Test;

class AplicadorProjecaoProdutoTest {

  private final AplicadorProjecaoProduto aplicador = new AplicadorProjecaoProduto();

  @Test
  void produtoCriadoGeraSnapshot() {
    var aplicado =
        aplicador.aplicar(
            Optional.empty(),
            atualizacao(
                FatoProdutoProjetado.CRIADO,
                "2026-11-28T12:00:00.000Z",
                "Caderno A5",
                true,
                "cat-papelaria"));

    assertEquals(
        new ProdutoProjetado(
            "prod-01", "Caderno A5", true, "cat-papelaria", "2026-11-28T12:00:00.000Z"),
        aplicado.orElseThrow());
  }

  @Test
  void produtoAtualizadoMesclaSomenteCamposPresentes() {
    var atual =
        new ProdutoProjetado(
            "prod-01", "Caderno A5", true, "cat-papelaria", "2026-11-28T12:00:00.000Z");
    var aplicado =
        aplicador.aplicar(
            Optional.of(atual),
            atualizacao(
                FatoProdutoProjetado.ATUALIZADO, "2026-11-28T12:01:00.000Z", null, false, null));

    assertEquals(
        new ProdutoProjetado(
            "prod-01", "Caderno A5", false, "cat-papelaria", "2026-11-28T12:01:00.000Z"),
        aplicado.orElseThrow());
  }

  @Test
  void atualizacaoSemSnapshotAnteriorNaoInventaProduto() {
    var aplicado =
        aplicador.aplicar(
            Optional.empty(),
            atualizacao(
                FatoProdutoProjetado.ATUALIZADO, "2026-11-28T12:00:00.000Z", null, false, null));

    assertTrue(aplicado.isEmpty());
  }

  @Test
  void eventoRepetidoOuAntigoNaoReverteAProjecao() {
    var atual =
        new ProdutoProjetado(
            "prod-01", "Caderno A5", false, "cat-papelaria", "2026-11-28T12:01:00.000Z");
    var repetido =
        aplicador.aplicar(
            Optional.of(atual),
            atualizacao(
                FatoProdutoProjetado.ATUALIZADO, "2026-11-28T12:01:00.000Z", null, true, null));
    var antigo =
        aplicador.aplicar(
            Optional.of(atual),
            atualizacao(
                FatoProdutoProjetado.ATUALIZADO, "2026-11-28T11:59:00.000Z", null, true, null));

    assertTrue(repetido.isEmpty());
    assertTrue(antigo.isEmpty());
  }

  @Test
  void eventoMaisRecenteSubstituiAProjecao() {
    var atual =
        new ProdutoProjetado(
            "prod-01", "Caderno A5", false, "cat-papelaria", "2026-11-28T12:00:00.000Z");
    var aplicado =
        aplicador.aplicar(
            Optional.of(atual),
            atualizacao(
                FatoProdutoProjetado.CRIADO, "2026-11-28T12:02:00.000Z", "Caderno A6", true, null));

    assertEquals("Caderno A6", aplicado.orElseThrow().nome());
    assertTrue(aplicado.orElseThrow().disponivel());
  }

  private static AtualizacaoProdutoProjetado atualizacao(
      FatoProdutoProjetado fato,
      String ocorridoEm,
      String nome,
      Boolean disponivel,
      String categoriaId) {
    return new AtualizacaoProdutoProjetado(
        fato, "prod-01", nome, disponivel, categoriaId, ocorridoEm);
  }
}
