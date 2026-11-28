import json
import socketserver
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

from pagamentos.api import ProvedorIndisponivel
from pagamentos.domain import ResultadoPagamento, SolicitacaoAutorizacao
from pagamentos.infra.http.provedor_http import ProvedorHttp


class ProvedorLocal(HTTPServer):
    def __init__(self) -> None:
        super().__init__(("127.0.0.1", 0), ManipuladorLocal)
        self.resposta: tuple[int, dict] = (200, {})
        self.rotas: list[str] = []
        self.corpos: list[dict] = []

    def server_bind(self) -> None:
        # Evita a resolução reversa de hostname que deixa o setup lento no macOS.
        socketserver.TCPServer.server_bind(self)
        self.server_name = "localhost"
        self.server_port = self.server_address[1]


class ManipuladorLocal(BaseHTTPRequestHandler):
    def do_POST(self) -> None:  # noqa: N802
        servidor: ProvedorLocal = self.server  # type: ignore[assignment]
        servidor.rotas.append(self.path)
        tamanho = int(self.headers.get("content-length", "0"))
        servidor.corpos.append(json.loads(self.rfile.read(tamanho)))
        status, corpo = servidor.resposta
        dados = json.dumps(corpo).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(dados)))
        self.end_headers()
        self.wfile.write(dados)

    def log_message(self, *_args) -> None:
        pass


@pytest.fixture
def provedor_local():
    servidor = ProvedorLocal()
    thread = threading.Thread(target=servidor.serve_forever, daemon=True)
    thread.start()
    yield servidor
    servidor.shutdown()
    servidor.server_close()
    thread.join()


def solicitacao() -> SolicitacaoAutorizacao:
    return SolicitacaoAutorizacao(
        pedido_id="ped-01", valor="10.00", moeda="BRL", token="tok-abc"
    )


def test_provedor_http_traduz_resposta_aprovada(provedor_local) -> None:
    provedor_local.resposta = (
        200,
        {
            "pedidoId": "ped-01",
            "resultado": "aprovado",
            "motivo": "aprovado-pelo-provedor",
        },
    )
    provedor = ProvedorHttp(f"http://127.0.0.1:{provedor_local.server_port}")

    resultado = provedor.autorizar(solicitacao())

    assert resultado.resultado == ResultadoPagamento.APROVADO
    assert resultado.motivo == "aprovado-pelo-provedor"
    assert provedor_local.rotas == ["/autorizar"]
    assert provedor_local.corpos[0] == {
        "pedidoId": "ped-01",
        "valor": "10.00",
        "moeda": "BRL",
        "token": "tok-abc",
    }


def test_provedor_http_traduz_recusa(provedor_local) -> None:
    provedor_local.resposta = (
        200,
        {
            "pedidoId": "ped-01",
            "resultado": "falhado",
            "motivo": "recusado-pelo-provedor",
        },
    )
    provedor = ProvedorHttp(f"http://127.0.0.1:{provedor_local.server_port}")

    assert provedor.autorizar(solicitacao()).resultado == ResultadoPagamento.FALHADO


def test_provedor_http_nao_aceita_resposta_de_outro_pedido(provedor_local) -> None:
    provedor_local.resposta = (
        200,
        {"pedidoId": "outro", "resultado": "aprovado", "motivo": "ok"},
    )
    provedor = ProvedorHttp(f"http://127.0.0.1:{provedor_local.server_port}")

    with pytest.raises(ProvedorIndisponivel):
        provedor.autorizar(solicitacao())


def test_provedor_http_nao_inventa_aprovacao_em_falha(provedor_local) -> None:
    provedor_local.resposta = (503, {"erro": "indisponivel"})
    provedor = ProvedorHttp(f"http://127.0.0.1:{provedor_local.server_port}")

    with pytest.raises(ProvedorIndisponivel):
        provedor.autorizar(solicitacao())
