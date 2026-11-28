from enum import Enum


class ResultadoPagamento(str, Enum):
    APROVADO = "aprovado"
    FALHADO = "falhado"
