package io.dio.pedidos.infra.mensageria;

import static org.junit.jupiter.api.Assertions.assertEquals;

import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.EventoPedido;
import io.dio.pedidos.domain.FatoPedido;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class EventoPedidoCloudEventsMapperTest {

  @Test
  void montaEnvelopeStructuredComFatoDePedidos() {
    var ocorridoEm = Instant.parse("2026-11-27T12:00:00Z");
    var evento =
        new EventoPedido(
            FatoPedido.PEDIDO_CRIADO, "ped-01", "prod-01", EstadoPedido.CREATED, ocorridoEm);

    var envelope = EventoPedidoCloudEventsMapper.toEnvelope(evento, "evento-01");

    assertEquals("1.0", envelope.specversion());
    assertEquals("io.dio.pedidos.v1.pedido-criado", envelope.type());
    assertEquals("/pedidos", envelope.source());
    assertEquals("evento-01", envelope.id());
    assertEquals("2026-11-27T12:00:00Z", envelope.time());
    assertEquals("application/json", envelope.datacontenttype());
    assertEquals("pedido-criado", envelope.data().fato());
    assertEquals("ped-01", envelope.data().pedidoId());
    assertEquals("prod-01", envelope.data().produtoId());
    assertEquals("Criado", envelope.data().estado());
  }
}
