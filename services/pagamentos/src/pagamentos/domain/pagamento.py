from dataclasses import dataclass
from datetime import datetime

from pagamentos.domain.resultado import ResultadoPagamento


@dataclass(frozen=True)
class Pagamento:
    id: str
    evento_id: str
    pedido_id: str
    resultado: ResultadoPagamento
    criado_em: datetime
