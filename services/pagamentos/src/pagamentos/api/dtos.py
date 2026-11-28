from dataclasses import dataclass

from pagamentos.domain import Pagamento, ResultadoPagamento


@dataclass(frozen=True)
class AutorizarPagamentoInput:
    pedido_id: str
    valor: str
    moeda: str
    token: str


@dataclass(frozen=True)
class AutorizarPagamentoOutput:
    id: str
    pedido_id: str
    resultado: ResultadoPagamento
    motivo: str


@dataclass(frozen=True)
class PagamentoOutput:
    id: str
    pedido_id: str
    resultado: ResultadoPagamento


def para_output(pagamento: Pagamento) -> PagamentoOutput:
    return PagamentoOutput(
        id=pagamento.id,
        pedido_id=pagamento.pedido_id,
        resultado=pagamento.resultado,
    )
