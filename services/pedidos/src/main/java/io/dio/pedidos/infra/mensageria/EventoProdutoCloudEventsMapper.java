package io.dio.pedidos.infra.mensageria;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.dio.pedidos.domain.AtualizacaoProdutoProjetado;
import io.dio.pedidos.domain.FatoProdutoProjetado;
import java.util.Optional;

/** Traduz o envelope CloudEvents do catálogo sem conhecer Spring, Kafka ou MySQL. */
public class EventoProdutoCloudEventsMapper {

  private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

  public Optional<AtualizacaoProdutoProjetado> mapear(String json) {
    try {
      JsonNode envelope = OBJECT_MAPPER.readTree(json);
      if (envelope == null || !"1.0".equals(envelope.path("specversion").asText(null))) {
        return Optional.empty();
      }
      JsonNode data = envelope.path("data");
      if (!data.isObject()) {
        return Optional.empty();
      }
      var fato = fato(data.path("fato").asText(null));
      if (fato.isEmpty()) {
        return Optional.empty();
      }
      var produtoId = texto(data.path("produtoId"));
      var ocorridoEm = texto(envelope.path("time"));
      if (produtoId == null || produtoId.isBlank() || ocorridoEm == null) {
        return Optional.empty();
      }
      return Optional.of(
          new AtualizacaoProdutoProjetado(
              fato.get(),
              produtoId,
              texto(data.path("nome")),
              data.path("disponivel").isBoolean() ? data.get("disponivel").asBoolean() : null,
              texto(data.path("categoriaId")),
              ocorridoEm));
    } catch (JsonProcessingException ex) {
      return Optional.empty();
    }
  }

  private static Optional<FatoProdutoProjetado> fato(String valor) {
    if ("produto-criado".equals(valor)) {
      return Optional.of(FatoProdutoProjetado.CRIADO);
    }
    if ("produto-atualizado".equals(valor)) {
      return Optional.of(FatoProdutoProjetado.ATUALIZADO);
    }
    return Optional.empty();
  }

  private static String texto(JsonNode no) {
    return no != null && no.isTextual() ? no.asText() : null;
  }
}
