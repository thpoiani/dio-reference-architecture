import json
import os
import time
from datetime import datetime
from uuid import uuid4

import grpc
from confluent_kafka import Consumer

from pagamentos.grpc import autorizacao_pb2, autorizacao_pb2_grpc

ALVO = os.environ.get("PAGAMENTOS_GRPC_TARGET", "pagamentos-mensageria:50052")
SEM_KAFKA = os.environ.get(
    "PAGAMENTOS_SEM_KAFKA_GRPC_TARGET", "pagamentos-kafka-indisponivel:50052"
)
BROKER = os.environ.get("KAFKA_BROKER", "kafka:19092")
TOPICO = os.environ.get("KAFKA_TOPICO_PAGAMENTOS", "dio.pagamentos.v1")


def autorizar(alvo: str, pedido_id: str, token: str = "tok-evento"):
    canal = grpc.insecure_channel(alvo)
    try:
        stub = autorizacao_pb2_grpc.AutorizacaoPagamentosStub(canal)
        return stub.Autorizar(
            autorizacao_pb2.AutorizarRequest(
                pedido_id=pedido_id, valor="10.00", moeda="BRL", token=token
            )
        )
    finally:
        canal.close()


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
    assert "token" not in json.dumps(evento), "o evento não pode carregar token"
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
    aprovado_id = f"ped-aprovado-{uuid4().hex}"
    falhado_id = f"ped-falhado-{uuid4().hex}"
    aprovado = autorizar(ALVO, aprovado_id)
    falhado = autorizar(ALVO, falhado_id, "recusar-evento")
    assert aprovado.resultado == "aprovado", aprovado
    assert falhado.resultado == "falhado", falhado

    assert bombear(
        45,
        lambda: all(do_pedido(pedido_id) for pedido_id in (aprovado_id, falhado_id)),
    ), f"eventos não encontrados no tópico {TOPICO}"
    drenar(5)

    conferir_cloud_event(
        do_pedido(aprovado_id)[0],
        fato="pagamento-aprovado",
        resultado="aprovado",
        pedido_id=aprovado_id,
        pagamento_id=aprovado.pagamento_id,
    )
    conferir_cloud_event(
        do_pedido(falhado_id)[0],
        fato="pagamento-falhado",
        resultado="falhado",
        pedido_id=falhado_id,
        pagamento_id=falhado.pagamento_id,
    )

    sem_broker = f"ped-sem-broker-{uuid4().hex}"
    try:
        autorizar(SEM_KAFKA, sem_broker)
    except grpc.RpcError as erro:
        assert erro.code() == grpc.StatusCode.UNAVAILABLE, erro.code()
    else:
        raise AssertionError("falha do broker não pode virar aprovação")

    drenar(10)
    assert not do_pedido(
        sem_broker
    ), "nenhum evento deve chegar ao tópico quando o broker falha"

    recuperado = autorizar(ALVO, sem_broker)
    assert recuperado.resultado == "aprovado", recuperado
    assert bombear(
        45, lambda: len(do_pedido(sem_broker)) >= 1
    ), "a repetição após a falha do broker deve publicar o evento"
    drenar(5)

    encontrados = do_pedido(sem_broker)
    assert len(encontrados) == 1, (sem_broker, encontrados)
    conferir_cloud_event(
        encontrados[0],
        fato="pagamento-aprovado",
        resultado="aprovado",
        pedido_id=sem_broker,
        pagamento_id=recuperado.pagamento_id,
    )
finally:
    consumer.close()

print(
    "Verificação dos eventos de pagamentos concluída: CloudEvents 1.0 structured em JSON no tópico dio.pagamentos.v1, sem token, com falha do broker sem aprovação e publicação após a repetição."
)
