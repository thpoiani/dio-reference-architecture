import pytest

from pagamentos.api import (
    AutorizarPagamento,
    AutorizarPagamentoInput,
    ProvedorIndisponivel,
    PublicacaoIndisponivel,
)
from pagamentos.domain import FatoPagamento, ResultadoPagamento
from tests.fakes import FakePagamentoRepository, FakePublicadorEventos


class FakeProvedor:
    def __init__(self, *, falhar: bool = False) -> None:
        self.falhar = falhar
        self.chamadas: list[object] = []

    def autorizar(self, solicitacao):
        self.chamadas.append(solicitacao)
        if self.falhar:
            raise ProvedorIndisponivel("provedor inalcançável")
        aprovado = not solicitacao.token.startswith("recusar-")
        resultado = (
            ResultadoPagamento.APROVADO if aprovado else ResultadoPagamento.FALHADO
        )
        motivo = "aprovado-pelo-provedor" if aprovado else "recusado-pelo-provedor"
        return type(
            "ResultadoAutorizacao",
            (),
            {"resultado": resultado, "motivo": motivo},
        )()


def entrada(pedido_id: str = "ped-01", token: str = "tok-abc") -> AutorizarPagamentoInput:
    return AutorizarPagamentoInput(
        pedido_id=pedido_id, valor="10.00", moeda="BRL", token=token
    )


def test_autorizacao_aprovada_persiste_e_publica_o_fato() -> None:
    repositorio = FakePagamentoRepository()
    publicador = FakePublicadorEventos()
    provedor = FakeProvedor()
    autorizar = AutorizarPagamento(repositorio, publicador, provedor)

    saida = autorizar.executar(entrada())

    assert saida.resultado == ResultadoPagamento.APROVADO
    assert saida.motivo == "aprovado-pelo-provedor"
    pagamento = repositorio.buscar_por_evento_id("ped-01")
    assert pagamento is not None and pagamento.id == saida.id
    assert pagamento.evento_id == "ped-01"
    assert len(publicador.eventos) == 1
    assert publicador.eventos[0].fato == FatoPagamento.PAGAMENTO_APROVADO


def test_autorizacao_recusada_publica_fato_de_falha() -> None:
    repositorio = FakePagamentoRepository()
    publicador = FakePublicadorEventos()
    autorizar = AutorizarPagamento(repositorio, publicador, FakeProvedor())

    saida = autorizar.executar(entrada(token="recusar-abc"))

    assert saida.resultado == ResultadoPagamento.FALHADO
    assert publicador.eventos[0].fato == FatoPagamento.PAGAMENTO_FALHADO


def test_repeticao_do_mesmo_pedido_nao_cobra_nem_publica_de_novo() -> None:
    repositorio = FakePagamentoRepository()
    publicador = FakePublicadorEventos()
    provedor = FakeProvedor()
    autorizar = AutorizarPagamento(repositorio, publicador, provedor)

    primeira = autorizar.executar(entrada())
    segunda = autorizar.executar(entrada())

    assert segunda.id == primeira.id
    assert len(provedor.chamadas) == 1
    assert len(publicador.eventos) == 1
    assert len(repositorio.salvos) == 1


def test_provedor_indisponivel_nao_persiste_nem_publica() -> None:
    repositorio = FakePagamentoRepository()
    publicador = FakePublicadorEventos()
    autorizar = AutorizarPagamento(repositorio, publicador, FakeProvedor(falhar=True))

    with pytest.raises(ProvedorIndisponivel):
        autorizar.executar(entrada())

    assert repositorio.salvos == []
    assert publicador.eventos == []


def test_falha_do_broker_remove_o_registro_e_preserva_o_resultado() -> None:
    repositorio = FakePagamentoRepository()
    publicador = FakePublicadorEventos(falhar=True)
    autorizar = AutorizarPagamento(repositorio, publicador, FakeProvedor())

    with pytest.raises(PublicacaoIndisponivel) as erro:
        autorizar.executar(entrada())

    assert erro.value.resultado == ResultadoPagamento.APROVADO
    assert repositorio.buscar_por_evento_id("ped-01") is None
    assert repositorio.removidos
