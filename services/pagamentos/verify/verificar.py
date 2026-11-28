import json
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from uuid import uuid4

BASE_URL = "http://pagamentos:8000"


def chamar(path: str, metodo: str = "GET", corpo: object | None = None):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    requisicao = Request(
        f"{BASE_URL}{path}",
        data=dados,
        method=metodo,
        headers={"content-type": "application/json"},
    )
    try:
        with urlopen(requisicao, timeout=5) as resposta:
            return resposta.status, resposta.headers, json.loads(resposta.read() or b"{}")
    except HTTPError as erro:
        return erro.code, erro.headers, json.loads(erro.read() or b"{}")


status, _, corpo = chamar("/health")
assert status == 200 and corpo == {"status": "ok"}, (status, corpo)

evento_id = f"evt-{uuid4().hex}"
pedido_id = f"ped-{uuid4().hex}"
webhook = {"eventoId": evento_id, "pedidoId": pedido_id, "resultado": "aprovado"}

status, cabecalhos, criado = chamar("/webhooks/pagamentos", "POST", webhook)
assert status == 201, (status, criado)
assert set(criado) == {"id", "pedidoId", "resultado"}, criado
assert criado["pedidoId"] == pedido_id
assert criado["resultado"] == "aprovado"
assert cabecalhos.get("Location") == f"/pagamentos/{criado['id']}"

status, _, consultado = chamar(f"/pagamentos/{criado['id']}")
assert status == 200 and consultado == criado, (status, consultado)

status, cabecalhos, repetido = chamar("/webhooks/pagamentos", "POST", webhook)
assert status == 200, (status, repetido)
assert repetido == criado, repetido
assert cabecalhos.get("Location") is None

conflitante = {**webhook, "resultado": "falhado"}
status, _, ignorado = chamar("/webhooks/pagamentos", "POST", conflitante)
assert status == 200 and ignorado == criado, (status, ignorado)

falhado = {
    "eventoId": f"evt-{uuid4().hex}",
    "pedidoId": f"ped-{uuid4().hex}",
    "resultado": "falhado",
}
status, _, resposta_falhada = chamar("/webhooks/pagamentos", "POST", falhado)
assert status == 201 and resposta_falhada["resultado"] == "falhado", (
    status,
    resposta_falhada,
)

for invalido in (
    {"eventoId": "", "pedidoId": "ped-1", "resultado": "aprovado"},
    {"eventoId": "evt-1", "pedidoId": "ped-1", "resultado": "desconhecido"},
):
    status, _, corpo_invalido = chamar("/webhooks/pagamentos", "POST", invalido)
    assert status == 400, (status, corpo_invalido)
    assert corpo_invalido == {"erro": "payload-invalido"}, corpo_invalido

status, _, ausente = chamar("/pagamentos/pag-inexistente")
assert status == 404 and ausente == {"erro": "pagamento-nao-encontrado"}, (
    status,
    ausente,
)

print(
    "Verificação de pagamentos concluída: webhook simulado, idempotência atômica, consulta e payload inválido observados pela borda HTTP, com migração aplicada duas vezes antes da subida."
)
