import json
import os
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from uuid import UUID, uuid4

import grpc

from pagamentos.grpc import autorizacao_pb2, autorizacao_pb2_grpc

BASE_URL = os.environ.get("PAGAMENTOS_URL", "http://pagamentos:8000")
ALVO = os.environ.get("PAGAMENTOS_GRPC_TARGET", "pagamentos:50052")
SEM_PROVEDOR = os.environ.get(
    "PAGAMENTOS_SEM_PROVEDOR_GRPC_TARGET", "pagamentos-provedor-indisponivel:50052"
)


def chamar(path: str):
    requisicao = Request(f"{BASE_URL}{path}", method="GET")
    try:
        with urlopen(requisicao, timeout=5) as resposta:
            return resposta.status, json.loads(resposta.read() or b"{}")
    except HTTPError as erro:
        return erro.code, json.loads(erro.read() or b"{}")


def cliente(alvo: str):
    canal = grpc.insecure_channel(alvo)
    return autorizacao_pb2_grpc.AutorizacaoPagamentosStub(canal), canal


def autorizar(stub, pedido_id: str, token: str):
    return stub.Autorizar(
        autorizacao_pb2.AutorizarRequest(
            pedido_id=pedido_id, valor="10.00", moeda="BRL", token=token
        )
    )


def conferir_id(valor: str) -> str:
    UUID(valor)
    return valor


status, corpo = chamar("/health")
assert status == 200 and corpo == {"status": "ok"}, (status, corpo)

assert set(autorizacao_pb2.AutorizarRequest.DESCRIPTOR.fields_by_name) == {
    "pedido_id",
    "valor",
    "moeda",
    "token",
}
assert set(autorizacao_pb2.AutorizarResponse.DESCRIPTOR.fields_by_name) == {
    "pagamento_id",
    "resultado",
    "motivo",
}

stub, canal = cliente(ALVO)
try:
    pedido_aprovado = f"ped-{uuid4().hex}"
    aprovado = autorizar(stub, pedido_aprovado, "tok-jornada")
    assert aprovado.resultado == "aprovado", aprovado
    assert aprovado.motivo == "aprovado-pelo-provedor", aprovado
    pagamento_id = conferir_id(aprovado.pagamento_id)

    status, consultado = chamar(f"/pagamentos/{pagamento_id}")
    assert status == 200, (status, consultado)
    assert consultado == {
        "id": pagamento_id,
        "pedidoId": pedido_aprovado,
        "resultado": "aprovado",
    }, consultado

    repetido = autorizar(stub, pedido_aprovado, "recusar-abc")
    assert repetido.pagamento_id == pagamento_id, repetido
    assert repetido.resultado == "aprovado", repetido
    assert repetido.motivo == "pagamento-ja-registrado", repetido

    pedido_recusado = f"ped-{uuid4().hex}"
    recusado = autorizar(stub, pedido_recusado, "recusar-abc")
    assert recusado.resultado == "falhado", recusado
    assert recusado.motivo == "recusado-pelo-provedor", recusado
    assert conferir_id(recusado.pagamento_id) != pagamento_id

    try:
        autorizar(stub, f"ped-{uuid4().hex}", "")
    except grpc.RpcError as erro:
        assert erro.code() == grpc.StatusCode.INVALID_ARGUMENT, erro.code()
    else:
        raise AssertionError("token vazio não pode ser autorizado")
finally:
    canal.close()

stub_sem_provedor, canal_sem_provedor = cliente(SEM_PROVEDOR)
try:
    pedido_sem_provedor = f"ped-{uuid4().hex}"
    try:
        autorizar(stub_sem_provedor, pedido_sem_provedor, "tok-jornada")
    except grpc.RpcError as erro:
        assert erro.code() == grpc.StatusCode.UNAVAILABLE, erro.code()
    else:
        raise AssertionError("falha do provedor não pode virar aprovação")
finally:
    canal_sem_provedor.close()

stub, canal = cliente(ALVO)
try:
    recuperado = autorizar(stub, pedido_sem_provedor, "tok-jornada")
    assert recuperado.resultado == "aprovado", recuperado
    assert recuperado.motivo == "aprovado-pelo-provedor", recuperado
finally:
    canal.close()

print(
    "Verificação de pagamentos concluída: autorização aprovada e recusada, "
    "idempotência por pedidoId, token vazio rejeitado e falha do provedor sem "
    "aprovação, observados pela borda gRPC e pela consulta HTTP."
)
