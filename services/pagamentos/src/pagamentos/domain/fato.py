from enum import Enum

from pagamentos.domain.resultado import ResultadoPagamento


class FatoPagamento(str, Enum):
    PAGAMENTO_APROVADO = "pagamento-aprovado"
    PAGAMENTO_FALHADO = "pagamento-falhado"


def fato_para(resultado: ResultadoPagamento) -> FatoPagamento:
    if resultado is ResultadoPagamento.APROVADO:
        return FatoPagamento.PAGAMENTO_APROVADO
    return FatoPagamento.PAGAMENTO_FALHADO
