import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from pagamentos.api import ProvedorIndisponivel
from pagamentos.domain import (
    ResultadoAutorizacao,
    ResultadoPagamento,
    SolicitacaoAutorizacao,
)


class ProvedorHttp:
    """Adaptador do provedor externo: traduz a resposta sem expor dado de cartão."""

    def __init__(self, url: str, timeout: float = 2.0) -> None:
        self._url = url.rstrip("/")
        self._timeout = timeout

    def autorizar(self, solicitacao: SolicitacaoAutorizacao) -> ResultadoAutorizacao:
        corpo = json.dumps(
            {
                "pedidoId": solicitacao.pedido_id,
                "valor": solicitacao.valor,
                "moeda": solicitacao.moeda,
                "token": solicitacao.token,
            }
        ).encode()
        requisicao = Request(
            f"{self._url}/autorizar",
            data=corpo,
            method="POST",
            headers={"content-type": "application/json"},
        )
        try:
            with urlopen(requisicao, timeout=self._timeout) as resposta:
                dados = json.loads(resposta.read())
        except (HTTPError, URLError, TimeoutError, ValueError, OSError) as erro:
            raise ProvedorIndisponivel("provedor indisponível") from erro

        try:
            if dados["pedidoId"] != solicitacao.pedido_id:
                raise ValueError("pedido divergente")
            resultado = ResultadoPagamento(dados["resultado"])
            motivo = dados["motivo"]
            if not isinstance(motivo, str) or not motivo:
                raise ValueError("motivo ausente")
        except (KeyError, TypeError, ValueError) as erro:
            raise ProvedorIndisponivel("resposta inválida do provedor") from erro

        return ResultadoAutorizacao(resultado=resultado, motivo=motivo)
