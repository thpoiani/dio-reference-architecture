from dataclasses import dataclass
from typing import Protocol

from pagamentos.domain.resultado import ResultadoPagamento


@dataclass(frozen=True)
class SolicitacaoAutorizacao:
    pedido_id: str
    valor: str
    moeda: str
    token: str


@dataclass(frozen=True)
class ResultadoAutorizacao:
    resultado: ResultadoPagamento
    motivo: str


class ProvedorPagamento(Protocol):
    def autorizar(self, solicitacao: SolicitacaoAutorizacao) -> ResultadoAutorizacao: ...
