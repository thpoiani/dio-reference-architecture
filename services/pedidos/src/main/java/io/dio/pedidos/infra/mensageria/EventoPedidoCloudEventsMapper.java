package io.dio.pedidos.infra.mensageria;

import io.dio.pedidos.domain.EventoPedido;
import io.dio.pedidos.infra.mappers.EstadoPedidoMapper;

public final class EventoPedidoCloudEventsMapper {

  private static final String SOURCE = "/pedidos";
  private static final String PREFIXO_TIPO = "io.dio.pedidos.v1.";

  private EventoPedidoCloudEventsMapper() {}

  public static EnvelopeCloudEvents toEnvelope(EventoPedido evento, String id) {
    return new EnvelopeCloudEvents(
        "1.0",
        PREFIXO_TIPO + evento.fato().valor(),
        SOURCE,
        id,
        evento.ocorridoEm().toString(),
        "application/json",
        new DadosPedido(
            evento.fato().valor(),
            evento.pedidoId(),
            evento.produtoId(),
            EstadoPedidoMapper.toLabel(evento.estado())));
  }

  public record EnvelopeCloudEvents(
      String specversion,
      String type,
      String source,
      String id,
      String time,
      String datacontenttype,
      DadosPedido data) {}

  public record DadosPedido(String fato, String pedidoId, String produtoId, String estado) {}
}
