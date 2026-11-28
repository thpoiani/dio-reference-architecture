import pytest

from pagamentos.api import ConsultarPagamento, PagamentoNaoEncontrado

from tests.fakes import FakePagamentoRepository, pagamento_de_exemplo


def test_consultar_pagamento_devolve_resultado_reconhecido() -> None:
    repositorio = FakePagamentoRepository()
    repositorio.salvar(pagamento_de_exemplo())

    resultado = ConsultarPagamento(repositorio).executar("pag-1")

    assert resultado.id == "pag-1"
    assert resultado.resultado.value == "aprovado"


def test_consultar_pagamento_inexistente_falha() -> None:
    with pytest.raises(PagamentoNaoEncontrado):
        ConsultarPagamento(FakePagamentoRepository()).executar("pag-ausente")
