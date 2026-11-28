from uuid import uuid4

from pagamentos.domain import EventoPagamento

SOURCE = "/pagamentos"
PREFIXO_TIPO = "io.dio.pagamentos.v1"


def para_cloud_event(evento: EventoPagamento) -> dict[str, object]:
    return {
        "specversion": "1.0",
        "type": f"{PREFIXO_TIPO}.{evento.fato.value}",
        "source": SOURCE,
        "id": str(uuid4()),
        "time": evento.ocorrido_em.isoformat().replace("+00:00", "Z"),
        "datacontenttype": "application/json",
        "data": {
            "fato": evento.fato.value,
            "pagamentoId": evento.pagamento_id,
            "pedidoId": evento.pedido_id,
            "resultado": evento.resultado.value,
        },
    }
