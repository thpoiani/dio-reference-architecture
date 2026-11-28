from concurrent import futures

import grpc

from pagamentos.api import (
    AutorizarPagamento,
    AutorizarPagamentoInput,
    ProvedorIndisponivel,
    PublicacaoIndisponivel,
)
from pagamentos.grpc import autorizacao_pb2, autorizacao_pb2_grpc


class ServicoAutorizacao(autorizacao_pb2_grpc.AutorizacaoPagamentosServicer):
    """Borda do comando: traduz o domínio sem registrar token em log."""

    def __init__(self, autorizar: AutorizarPagamento) -> None:
        self._autorizar = autorizar

    def Autorizar(self, requisicao, contexto):  # noqa: N802
        if not requisicao.pedido_id or not requisicao.moeda or not requisicao.token:
            contexto.abort(
                grpc.StatusCode.INVALID_ARGUMENT,
                "pedidoId, moeda e token são obrigatórios",
            )

        try:
            saida = self._autorizar.executar(
                AutorizarPagamentoInput(
                    pedido_id=requisicao.pedido_id,
                    valor=requisicao.valor,
                    moeda=requisicao.moeda,
                    token=requisicao.token,
                )
            )
        except ProvedorIndisponivel:
            contexto.abort(
                grpc.StatusCode.UNAVAILABLE, "autorização de pagamento indisponível"
            )
        except PublicacaoIndisponivel as erro:
            # A compensação já removeu o registro; o resultado da tentativa
            # permanece explícito na resposta, sem token nem dado de cartão.
            resultado = erro.resultado.value if erro.resultado is not None else "indeterminado"
            contexto.abort(
                grpc.StatusCode.UNAVAILABLE,
                f"publicação indisponível; resultado={resultado}",
            )

        return autorizacao_pb2.AutorizarResponse(
            pagamento_id=saida.id,
            resultado=saida.resultado.value,
            motivo=saida.motivo,
        )


def criar_servidor(
    autorizar: AutorizarPagamento, porta: int
) -> tuple[grpc.Server, int]:
    servidor = grpc.server(futures.ThreadPoolExecutor(max_workers=4))
    autorizacao_pb2_grpc.add_AutorizacaoPagamentosServicer_to_server(
        ServicoAutorizacao(autorizar), servidor
    )
    porta_ligada = servidor.add_insecure_port(f"[::]:{porta}")
    return servidor, porta_ligada
