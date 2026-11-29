package io.dio.pedidos.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Optional;
import org.junit.jupiter.api.Test;

class ProjecaoReferenciaValidatorTest {

  @Test
  void produtoDisponivelNaProjecaoEhAceito() {
    var repositorio = new FakeProdutoProjetadoRepository();
    repositorio.salvar(produto(true));
    var validator = new ProjecaoReferenciaValidator(repositorio);

    assertEquals(ResultadoValidacao.ACCEPTED, validator.validar("prod-01"));
  }

  @Test
  void produtoIndisponivelNaProjecaoEhRecusado() {
    var repositorio = new FakeProdutoProjetadoRepository();
    repositorio.salvar(produto(false));
    var validator = new ProjecaoReferenciaValidator(repositorio);

    assertEquals(ResultadoValidacao.REJECTED, validator.validar("prod-01"));
  }

  @Test
  void produtoSemProjecaoEhReferenciaAusente() {
    var validator = new ProjecaoReferenciaValidator(new FakeProdutoProjetadoRepository());

    assertEquals(ResultadoValidacao.MISSING_REFERENCE, validator.validar("prod-inexistente"));
  }

  @Test
  void falhaNaLeituraDaProjecaoNaoEhInventadaComoAprovacao() {
    var validator = new ProjecaoReferenciaValidator(new FakeProdutoProjetadoRepositoryQueFalha());

    assertEquals(ResultadoValidacao.DEPENDENCY_UNAVAILABLE, validator.validar("prod-01"));
  }

  private static ProdutoProjetado produto(boolean disponivel) {
    return new ProdutoProjetado(
        "prod-01", "Caderno A5", disponivel, "cat-papelaria", "2026-11-28T12:00:00.000Z");
  }

  private static class FakeProdutoProjetadoRepository implements ProdutoProjetadoRepository {

    private ProdutoProjetado produto;

    @Override
    public Optional<ProdutoProjetado> buscar(String produtoId) {
      return Optional.ofNullable(produto).filter((p) -> p.produtoId().equals(produtoId));
    }

    @Override
    public void salvar(ProdutoProjetado produto) {
      this.produto = produto;
    }
  }

  private static class FakeProdutoProjetadoRepositoryQueFalha
      implements ProdutoProjetadoRepository {

    @Override
    public Optional<ProdutoProjetado> buscar(String produtoId) {
      throw new IllegalStateException("projeção inalcançável");
    }

    @Override
    public void salvar(ProdutoProjetado produto) {}
  }
}
