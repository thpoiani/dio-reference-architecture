import json
from collections.abc import Callable
from typing import Protocol

from confluent_kafka import Producer

from pagamentos.api import PublicacaoIndisponivel
from pagamentos.domain import EventoPagamento
from pagamentos.infra.mensageria.cloud_events import para_cloud_event

TOPICO = "dio.pagamentos.v1"
TEMPO_LIMITE_FLUSH = 5


class ProducerPort(Protocol):
    def produce(
        self,
        topico: str,
        value: bytes,
        on_delivery: Callable[[object, object], None],
    ) -> None: ...

    def flush(self, timeout: float) -> int: ...

    def purge(self) -> None: ...

    def poll(self, timeout: float) -> object | None: ...


class KafkaPublicadorEventos:
    def __init__(self, producer: ProducerPort) -> None:
        self._producer = producer

    @classmethod
    def para_broker(cls, broker: str) -> "KafkaPublicadorEventos":
        return cls(Producer({"bootstrap.servers": broker}))

    def publicar(self, evento: EventoPagamento) -> None:
        erros: list[str] = []

        def ao_entregar(erro: object, _mensagem: object) -> None:
            if erro is not None:
                erros.append(str(erro))

        self._producer.produce(
            TOPICO,
            value=json.dumps(para_cloud_event(evento)).encode(),
            on_delivery=ao_entregar,
        )
        pendentes = self._producer.flush(TEMPO_LIMITE_FLUSH)

        if erros or pendentes:
            # Sem purga, uma mensagem que falhou ficaria na fila e poderia ser
            # entregue depois da remoção compensatória do registro (ADR-0016).
            self._producer.purge()
            self._producer.poll(0)
            raise PublicacaoIndisponivel(
                "falha ao publicar evento de pagamento", resultado=evento.resultado
            )
