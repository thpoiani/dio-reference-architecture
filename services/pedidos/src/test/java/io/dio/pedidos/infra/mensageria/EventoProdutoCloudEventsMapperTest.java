package io.dio.pedidos.infra.mensageria;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import io.dio.pedidos.domain.FatoProdutoProjetado;
import org.junit.jupiter.api.Test;

class EventoProdutoCloudEventsMapperTest {

  private final EventoProdutoCloudEventsMapper mapper = new EventoProdutoCloudEventsMapper();

  @Test
  void produtoCriadoEhTraduzidoDoEnvelopeCloudEvents() {
    var json =
        """
        {
          "specversion": "1.0",
          "type": "io.dio.catalogo.produto.v1.criado",
          "source": "/catalogo",
          "id": "8bcf6dc5-9b5b-47da-8a17-e7f9e5483a20",
          "time": "2026-11-28T12:00:00.000Z",
          "datacontenttype": "application/json",
          "data": {
            "fato": "produto-criado",
            "produtoId": "prod-01",
            "categoriaId": "cat-papelaria",
            "nome": "Caderno A5",
            "disponivel": true
          }
        }
        """;

    var atualizacao = mapper.mapear(json).orElseThrow();

    assertEquals(FatoProdutoProjetado.CRIADO, atualizacao.fato());
    assertEquals("prod-01", atualizacao.produtoId());
    assertEquals("Caderno A5", atualizacao.nome());
    assertEquals(true, atualizacao.disponivel());
    assertEquals("cat-papelaria", atualizacao.categoriaId());
    assertEquals("2026-11-28T12:00:00.000Z", atualizacao.ocorridoEm());
  }

  @Test
  void produtoAtualizadoPreservaCamposAusentesComoNulos() {
    var json =
        """
        {
          "specversion": "1.0",
          "type": "io.dio.catalogo.produto.v1.atualizado",
          "source": "/catalogo",
          "id": "3c9b5d4f-4efa-4f30-960d-3f76a6821b15",
          "time": "2026-11-28T12:01:00.000Z",
          "datacontenttype": "application/json",
          "data": {
            "fato": "produto-atualizado",
            "produtoId": "prod-01",
            "disponivel": false
          }
        }
        """;

    var atualizacao = mapper.mapear(json).orElseThrow();

    assertEquals(FatoProdutoProjetado.ATUALIZADO, atualizacao.fato());
    assertEquals(false, atualizacao.disponivel());
    assertEquals(null, atualizacao.nome());
    assertEquals(null, atualizacao.categoriaId());
  }

  @Test
  void relacionamentoAlteradoEhIgnoradoPeloFato() {
    var json =
        """
        {
          "specversion": "1.0",
          "type": "io.dio.catalogo.produto.v1.relacionamento-alterado",
          "source": "/catalogo",
          "id": "f3d20b0e-1e60-4f6a-8dc6-0e0e5e05f7a3",
          "time": "2026-11-28T12:02:00.000Z",
          "datacontenttype": "application/json",
          "data": {
            "fato": "relacionamento-alterado",
            "produtoId": "prod-01",
            "relacionadoId": "prod-02"
          }
        }
        """;

    assertTrue(mapper.mapear(json).isEmpty());
  }

  @Test
  void envelopeSemSpecversionOuSemProdutoIdNaoEhAplicado() {
    assertTrue(
        mapper
            .mapear(
                """
                {"type":"io.dio.catalogo.produto.v1.criado","data":{"fato":"produto-criado","produtoId":"prod-01"}}
                """)
            .isEmpty());
    assertTrue(
        mapper
            .mapear(
                """
                {"specversion":"1.0","time":"2026-11-28T12:00:00.000Z","data":{"fato":"produto-criado"}}
                """)
            .isEmpty());
  }

  @Test
  void jsonMalformadoNaoEhAplicado() {
    assertTrue(mapper.mapear("{").isEmpty());
  }
}
