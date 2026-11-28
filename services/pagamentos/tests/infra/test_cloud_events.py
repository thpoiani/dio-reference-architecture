import json

from pagamentos.domain import FatoPagamento, ResultadoPagamento
from pagamentos.infra.mensageria.cloud_events import para_cloud_event

from tests.fakes import evento_de_exemplo


def test_envelope_e_cloud_events_1_0_structured() -> None:
    envelope = para_cloud_event(evento_de_exemplo())

    assert set(envelope) == {
        "specversion",
        "type",
        "source",
        "id",
        "time",
        "datacontenttype",
        "data",
    }
    assert envelope["specversion"] == "1.0"
    assert envelope["type"] == "io.dio.pagamentos.v1.pagamento-aprovado"
    assert envelope["source"] == "/pagamentos"
    assert envelope["datacontenttype"] == "application/json"
    assert envelope["id"]
    assert envelope["time"] == "2026-11-27T12:30:00Z"
    assert json.loads(json.dumps(envelope)) == envelope


def test_dado_contem_apenas_fato_e_identificadores_do_contexto() -> None:
    envelope = para_cloud_event(evento_de_exemplo())

    assert envelope["data"] == {
        "fato": "pagamento-aprovado",
        "pagamentoId": "pag-1",
        "pedidoId": "ped-1",
        "resultado": "aprovado",
    }


def test_tipo_derivado_do_fato_de_falha() -> None:
    envelope = para_cloud_event(
        evento_de_exemplo(
            fato=FatoPagamento.PAGAMENTO_FALHADO,
            resultado=ResultadoPagamento.FALHADO,
        )
    )

    assert envelope["type"] == "io.dio.pagamentos.v1.pagamento-falhado"
    assert envelope["data"]["resultado"] == "falhado"
