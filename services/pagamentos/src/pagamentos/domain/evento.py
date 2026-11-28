from dataclasses import dataclass
from datetime import datetime

from pagamentos.domain.fato import FatoPagamento
from pagamentos.domain.resultado import ResultadoPagamento


@dataclass(frozen=True)
class EventoPagamento:
    fato: FatoPagamento
    pagamento_id: str
    pedido_id: str
    resultado: ResultadoPagamento
    ocorrido_em: datetime
