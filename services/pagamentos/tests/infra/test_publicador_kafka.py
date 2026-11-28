import json

import pytest

from pagamentos.api import PublicacaoIndisponivel
from pagamentos.domain import ResultadoPagamento
from pagamentos.infra.mensageria.publicador_kafka import KafkaPublicadorEventos

from tests.fakes import evento_de_exemplo


class FakeProducer:
    def __init__(self, *, erro_entrega: object | None = None, pendentes: int = 0) -> None:
        self.erro_entrega = erro_entrega
        self.pendentes = pendentes
        self.mensagens: list[tuple[str, bytes]] = []
        self.purgas = 0

    def produce(self, topico: str, value: bytes, on_delivery) -> None:
        self.mensagens.append((topico, value))
        on_delivery(self.erro_entrega, None)

    def flush(self, timeout: float) -> int:
        return self.pendentes

    def purge(self) -> None:
        self.purgas += 1

    def poll(self, timeout: float) -> None:
        return None


def test_publica_cloud_event_no_topico_do_contexto() -> None:
    producer = FakeProducer()

    KafkaPublicadorEventos(producer).publicar(evento_de_exemplo())

    assert len(producer.mensagens) == 1
    topico, conteudo = producer.mensagens[0]
    assert topico == "dio.pagamentos.v1"
    envelope = json.loads(conteudo)
    assert envelope["type"] == "io.dio.pagamentos.v1.pagamento-aprovado"
    assert envelope["data"]["pagamentoId"] == "pag-1"
    assert producer.purgas == 0


def test_erro_de_entrega_vira_publicacao_indisponivel_com_resultado() -> None:
    producer = FakeProducer(erro_entrega="broker indisponível")

    with pytest.raises(PublicacaoIndisponivel) as erro:
        KafkaPublicadorEventos(producer).publicar(evento_de_exemplo())

    assert erro.value.resultado is ResultadoPagamento.APROVADO
    assert producer.purgas == 1


def test_mensagens_nao_entregues_no_flush_viram_publicacao_indisponivel() -> None:
    producer = FakeProducer(pendentes=1)

    with pytest.raises(PublicacaoIndisponivel):
        KafkaPublicadorEventos(producer).publicar(evento_de_exemplo())

    assert producer.purgas == 1
