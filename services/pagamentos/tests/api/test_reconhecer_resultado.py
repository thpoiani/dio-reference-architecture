import pytest

from pagamentos.api import (
    PublicacaoIndisponivel,
    ReconhecerResultado,
    ReconhecerResultadoInput,
)
from pagamentos.domain import FatoPagamento, ResultadoPagamento

from tests.fakes import FakePagamentoRepository, FakePublicadorEventos


def test_reconhece_resultado_aprovado_e_publica_uma_vez() -> None:
    repositorio = FakePagamentoRepository()
    publicador = FakePublicadorEventos()
    caso_de_uso = ReconhecerResultado(repositorio, publicador)

    resultado = caso_de_uso.executar(
        ReconhecerResultadoInput(
            evento_id="evt-1",
            pedido_id="ped-1",
            resultado=ResultadoPagamento.APROVADO,
        )
    )

    assert resultado.criado is True
    assert resultado.resultado is ResultadoPagamento.APROVADO
    assert repositorio.buscar_por_id(resultado.id).pedido_id == "ped-1"
    assert len(publicador.eventos) == 1
    assert publicador.eventos[0].fato is FatoPagamento.PAGAMENTO_APROVADO
    assert publicador.eventos[0].pagamento_id == resultado.id


def test_reconhece_resultado_falhado_e_publica_fato_distinto() -> None:
    repositorio = FakePagamentoRepository()
    publicador = FakePublicadorEventos()
    caso_de_uso = ReconhecerResultado(repositorio, publicador)

    resultado = caso_de_uso.executar(
        ReconhecerResultadoInput("evt-2", "ped-2", ResultadoPagamento.FALHADO)
    )

    assert resultado.resultado is ResultadoPagamento.FALHADO
    assert publicador.eventos[0].fato is FatoPagamento.PAGAMENTO_FALHADO


def test_repeticao_do_mesmo_evento_nao_persiste_nem_publica() -> None:
    repositorio = FakePagamentoRepository()
    publicador = FakePublicadorEventos()
    caso_de_uso = ReconhecerResultado(repositorio, publicador)
    entrada = ReconhecerResultadoInput(
        "evt-3", "ped-3", ResultadoPagamento.APROVADO
    )

    primeiro = caso_de_uso.executar(entrada)
    segundo = caso_de_uso.executar(entrada)

    assert segundo.criado is False
    assert segundo.id == primeiro.id
    assert len(repositorio.salvos) == 1
    assert len(publicador.eventos) == 1


def test_falha_de_publicacao_remove_o_registro_para_permitir_repeticao() -> None:
    repositorio = FakePagamentoRepository()
    publicador = FakePublicadorEventos(falhar=True)
    caso_de_uso = ReconhecerResultado(repositorio, publicador)
    entrada = ReconhecerResultadoInput(
        "evt-4", "ped-4", ResultadoPagamento.APROVADO
    )

    with pytest.raises(PublicacaoIndisponivel, match="broker indisponível"):
        caso_de_uso.executar(entrada)

    assert repositorio.pagamentos == {}
    assert len(repositorio.removidos) == 1

    publicador.falhar = False
    resultado = caso_de_uso.executar(entrada)

    assert resultado.criado is True
    assert len(publicador.eventos) == 1
