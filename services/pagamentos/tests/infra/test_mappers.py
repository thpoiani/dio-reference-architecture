from types import SimpleNamespace

import pytest

from pagamentos.api import ResultadoInvalido
from pagamentos.domain import ResultadoPagamento
from pagamentos.infra.http.mappers import para_entrada


@pytest.mark.parametrize(
    ("evento_id", "pedido_id", "resultado"),
    [
        ("", "ped-1", "aprovado"),
        ("evt-1", "", "aprovado"),
        ("evt-1", "ped-1", "desconhecido"),
    ],
)
def test_validacao_fica_na_adaptacao_http(
    evento_id: str, pedido_id: str, resultado: str
) -> None:
    requisicao = SimpleNamespace(
        eventoId=evento_id, pedidoId=pedido_id, resultado=resultado
    )

    with pytest.raises(ResultadoInvalido):
        para_entrada(requisicao)


def test_traduz_para_dto_imutavel_da_api() -> None:
    requisicao = SimpleNamespace(
        eventoId="evt-1", pedidoId="ped-1", resultado="aprovado"
    )

    entrada = para_entrada(requisicao)

    assert entrada.resultado is ResultadoPagamento.APROVADO
