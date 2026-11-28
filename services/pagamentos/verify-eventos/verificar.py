import json
import os
import time
from datetime import datetime
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from uuid import uuid4

from confluent_kafka import Consumer

URL = os.environ.get("PAGAMENTOS_URL", "http://pagamentos-mensageria:8000")
URL_SEM_KAFKA = os.environ.get(
    "PAGAMENTOS_SEM_KAFKA_URL", "http://pagamentos-kafka-indisponivel:8000"
)
BROKER = os.environ.get("KAFKA_BROKER", "kafka:19092")
TOPICO = os.environ.get("KAFKA_TOPICO_PAGAMENTOS", "dio.pagamentos.v1")


def chamar(base: str, corpo: dict) -> tuple[int, dict]:
    requisicao = Request(
        f"{base}/webhooks/pagamentos",
        data=json.dumps(corpo).encode(),
        method="POST",
        headers={"content-type": "application/json"},
    )
    try:
        with urlopen(requisicao, timeout=20) as resposta:
            return resposta.status, json.loads(resposta.read() or b"{}")
    except HTTPError as erro:
        return erro.code, json.loads(erro.read() or b"{}")


consumer = Consumer(
    {
        "bootstrap.servers": BROKER,
        "group.id": f"verificacao-eventos-pagamentos-{uuid4().hex}",
        "auto.offset.reset": "earliest",
    }
)
consumer.subscribe([TOPICO])
eventos: list[dict] = []


def bombear(limite_segundos: int, predicado) -> bool:
    fim = time.monotonic() + limite_segundos
    while time.monotonic() < fim:
        mensagem = consumer.poll(1.0)
        if mensagem is None or mensagem.error():
            continue
        eventos.append(json.loads(mensagem.value()))
        if predicado():
            return True
    return False


def drenar(limite_segundos: int) -> None:
    bombear(limite_segundos, lambda: False)


def do_pedido(pedido_id: str) -> list[dict]:
    return [
        evento
        for evento in eventos
        if evento.get("data", {}).get("pedidoId") == pedido_id
    ]


def conferir_cloud_event(
    evento: dict, *, fato: str, resultado: str, pedido_id: str, pagamento_id: str
) -> None:
    assert set(evento) == {
        "specversion",
        "type",
        "source",
        "id",
        "time",
        "datacontenttype",
        "data",
    }, evento
    assert evento["specversion"] == "1.0"
    assert evento["type"] == f"io.dio.pagamentos.v1.{fato}"
    assert evento["source"] == "/pagamentos"
    assert evento["datacontenttype"] == "application/json"
    assert evento["id"]
    assert datetime.fromisoformat(evento["time"].replace("Z", "+00:00")).tzinfo
    assert evento["data"] == {
        "fato": fato,
        "pagamentoId": pagamento_id,
        "pedidoId": pedido_id,
        "resultado": resultado,
    }


try:
    aprovado = {
        "eventoId": f"evt-aprovado-{uuid4().hex}",
        "pedidoId": f"ped-aprovado-{uuid4().hex}",
        "resultado": "aprovado",
    }
    falhado = {
        "eventoId": f"evt-falhado-{uuid4().hex}",
        "pedidoId": f"ped-falhado-{uuid4().hex}",
        "resultado": "falhado",
    }
    for corpo in (aprovado, falhado):
        status, resposta = chamar(URL, corpo)
        assert status == 201, (status, resposta)
        corpo["pagamentoId"] = resposta["id"]

    assert bombear(
        45,
        lambda: all(do_pedido(corpo["pedidoId"]) for corpo in (aprovado, falhado)),
    ), f"eventos não encontrados no tópico {TOPICO}"
    drenar(5)

    for corpo, fato, resultado in (
        (aprovado, "pagamento-aprovado", "aprovado"),
        (falhado, "pagamento-falhado", "falhado"),
    ):
        encontrados = do_pedido(corpo["pedidoId"])
        assert len(encontrados) == 1, (corpo, encontrados)
        conferir_cloud_event(
            encontrados[0],
            fato=fato,
            resultado=resultado,
            pedido_id=corpo["pedidoId"],
            pagamento_id=corpo["pagamentoId"],
        )

    sem_broker = {
        "eventoId": f"evt-sem-broker-{uuid4().hex}",
        "pedidoId": f"ped-sem-broker-{uuid4().hex}",
        "resultado": "aprovado",
    }
    status, resposta = chamar(URL_SEM_KAFKA, sem_broker)
    assert status == 503, (status, resposta)
    assert resposta == {"erro": "publicacao-indisponivel", "resultado": "aprovado"}

    drenar(10)
    assert not do_pedido(
        sem_broker["pedidoId"]
    ), "nenhum evento deve chegar ao tópico quando o broker falha"

    status, recuperado = chamar(URL, sem_broker)
    assert status == 201 and recuperado["resultado"] == "aprovado", (
        status,
        recuperado,
    )
    sem_broker["pagamentoId"] = recuperado["id"]
    assert bombear(
        45, lambda: len(do_pedido(sem_broker["pedidoId"])) >= 1
    ), "a repetição após a falha do broker deve publicar o evento"
    drenar(5)

    encontrados = do_pedido(sem_broker["pedidoId"])
    assert len(encontrados) == 1, (sem_broker, encontrados)
    conferir_cloud_event(
        encontrados[0],
        fato="pagamento-aprovado",
        resultado="aprovado",
        pedido_id=sem_broker["pedidoId"],
        pagamento_id=sem_broker["pagamentoId"],
    )
finally:
    consumer.close()

print(
    "Verificação dos eventos de pagamentos concluída: CloudEvents 1.0 structured em JSON no tópico dio.pagamentos.v1, com 503 e nenhum evento quando o broker falha."
)
