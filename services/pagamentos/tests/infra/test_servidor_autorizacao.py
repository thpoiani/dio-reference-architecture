import grpc
import pytest

from pagamentos.api import (
    AutorizarPagamentoInput,
    AutorizarPagamentoOutput,
    ProvedorIndisponivel,
    PublicacaoIndisponivel,
)
from pagamentos.domain import ResultadoPagamento
from pagamentos.infra.grpc.servidor_autorizacao import criar_servidor
from pagamentos.grpc import autorizacao_pb2, autorizacao_pb2_grpc


class AutorizacaoFalsa:
    def __init__(self, *, erro: Exception | None = None) -> None:
        self.erro = erro
        self.entradas: list[AutorizarPagamentoInput] = []

    def executar(self, entrada: AutorizarPagamentoInput) -> AutorizarPagamentoOutput:
        self.entradas.append(entrada)
        if self.erro is not None:
            raise self.erro
        return AutorizarPagamentoOutput(
            id="pag-1",
            pedido_id=entrada.pedido_id,
            resultado=ResultadoPagamento.APROVADO,
            motivo="aprovado-pelo-provedor",
        )


@pytest.fixture
def cliente():
    criados = []

    def criar(erro: Exception | None = None):
        autorizacao = AutorizacaoFalsa(erro=erro)
        servidor, porta = criar_servidor(autorizacao, 0)
        servidor.start()
        canal = grpc.insecure_channel(f"localhost:{porta}")
        criados.append((canal, servidor))
        return autorizacao_pb2_grpc.AutorizacaoPagamentosStub(canal), autorizacao

    yield criar
    for canal, servidor in criados:
        canal.close()
        servidor.stop(grace=0)


def requisicao() -> autorizacao_pb2.AutorizarRequest:
    return autorizacao_pb2.AutorizarRequest(
        pedido_id="ped-01", valor="10.00", moeda="BRL", token="tok-abc"
    )


def test_comando_devolve_resultado_sem_dado_de_cartao(cliente) -> None:
    stub, autorizacao = cliente()

    resposta = stub.Autorizar(requisicao())

    assert resposta.pagamento_id == "pag-1"
    assert resposta.resultado == "aprovado"
    assert resposta.motivo == "aprovado-pelo-provedor"
    assert autorizacao.entradas[0].token == "tok-abc"
    assert set(autorizacao_pb2.AutorizarRequest.DESCRIPTOR.fields_by_name) == {
        "pedido_id",
        "valor",
        "moeda",
        "token",
    }


def test_provedor_indisponivel_vira_unavailable(cliente) -> None:
    stub, _ = cliente(ProvedorIndisponivel("provedor fora do ar"))

    with pytest.raises(grpc.RpcError) as erro:
        stub.Autorizar(requisicao())

    assert erro.value.code() == grpc.StatusCode.UNAVAILABLE


def test_falha_do_broker_nao_aprova_silenciosamente(cliente) -> None:
    stub, _ = cliente(
        PublicacaoIndisponivel(
            "broker fora do ar", resultado=ResultadoPagamento.APROVADO
        )
    )

    with pytest.raises(grpc.RpcError) as erro:
        stub.Autorizar(requisicao())

    assert erro.value.code() == grpc.StatusCode.UNAVAILABLE
    assert "resultado=aprovado" in erro.value.details()


def test_token_vazio_e_rejeitado(cliente) -> None:
    stub, autorizacao = cliente()

    with pytest.raises(grpc.RpcError) as erro:
        stub.Autorizar(
            autorizacao_pb2.AutorizarRequest(
                pedido_id="ped-01", valor="10.00", moeda="BRL", token=""
            )
        )

    assert erro.value.code() == grpc.StatusCode.INVALID_ARGUMENT
    assert autorizacao.entradas == []
