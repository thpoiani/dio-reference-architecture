from datetime import UTC, datetime
from uuid import uuid4

from pagamentos.api.dtos import (
    AutorizarPagamentoInput,
    AutorizarPagamentoOutput,
)
from pagamentos.api.erros import PublicacaoIndisponivel
from pagamentos.domain import (
    EventoPagamento,
    Pagamento,
    PagamentoRepository,
    ProvedorPagamento,
    PublicadorEventos,
    SolicitacaoAutorizacao,
    fato_para,
)


class AutorizarPagamento:
    def __init__(
        self,
        repositorio: PagamentoRepository,
        publicador: PublicadorEventos,
        provedor: ProvedorPagamento,
    ) -> None:
        self._repositorio = repositorio
        self._publicador = publicador
        self._provedor = provedor

    def executar(self, entrada: AutorizarPagamentoInput) -> AutorizarPagamentoOutput:
        existente = self._repositorio.buscar_por_evento_id(entrada.pedido_id)
        if existente is not None:
            return self._resposta(existente, motivo="pagamento-ja-registrado")

        autorizacao = self._provedor.autorizar(
            SolicitacaoAutorizacao(
                pedido_id=entrada.pedido_id,
                valor=entrada.valor,
                moeda=entrada.moeda,
                token=entrada.token,
            )
        )
        agora = datetime.now(UTC)
        pagamento = Pagamento(
            id=str(uuid4()),
            evento_id=entrada.pedido_id,
            pedido_id=entrada.pedido_id,
            resultado=autorizacao.resultado,
            criado_em=agora,
        )
        registrado = self._repositorio.registrar_se_ausente(pagamento)
        if registrado is None:
            concorrente = self._repositorio.buscar_por_evento_id(entrada.pedido_id)
            assert concorrente is not None
            return self._resposta(concorrente, motivo="pagamento-ja-registrado")

        evento = EventoPagamento(
            fato=fato_para(registrado.resultado),
            pagamento_id=registrado.id,
            pedido_id=registrado.pedido_id,
            resultado=registrado.resultado,
            ocorrido_em=agora,
        )
        try:
            self._publicador.publicar(evento)
        except PublicacaoIndisponivel as erro:
            self._repositorio.remover(registrado.id)
            raise PublicacaoIndisponivel(
                str(erro), resultado=registrado.resultado
            ) from erro

        return self._resposta(registrado, motivo=autorizacao.motivo)

    @staticmethod
    def _resposta(pagamento: Pagamento, *, motivo: str) -> AutorizarPagamentoOutput:
        return AutorizarPagamentoOutput(
            id=pagamento.id,
            pedido_id=pagamento.pedido_id,
            resultado=pagamento.resultado,
            motivo=motivo,
        )
