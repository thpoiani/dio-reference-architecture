from dataclasses import dataclass

from pagamentos.domain import Pagamento, ResultadoPagamento


@dataclass(frozen=True)
class ReconhecerResultadoInput:
    evento_id: str
    pedido_id: str
    resultado: ResultadoPagamento


@dataclass(frozen=True)
class ReconhecerResultadoOutput:
    id: str
    pedido_id: str
    resultado: ResultadoPagamento
    criado: bool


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
