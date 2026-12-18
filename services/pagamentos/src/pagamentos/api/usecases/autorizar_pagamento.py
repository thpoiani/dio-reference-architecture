import logging
from datetime import UTC, datetime
from uuid import uuid4

from opentelemetry import trace
from opentelemetry.trace import Status, StatusCode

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
    ResultadoPagamento,
    SolicitacaoAutorizacao,
    fato_para,
)

_logger = logging.getLogger("pagamentos.autorizar")
_tracer = trace.get_tracer("dio.pagamentos")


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
        with _tracer.start_as_current_span(
            "pagamentos.autorizar",
            attributes={"pedido.id": entrada.pedido_id},
        ) as span:
            _logger.info(
                "pagamento.autorizacao_iniciada",
                extra={
                    "evento": "pagamento.autorizacao_iniciada",
                    "pedido_id": entrada.pedido_id,
                },
            )
            existente = self._repositorio.buscar_por_evento_id(entrada.pedido_id)
            if existente is not None:
                span.set_attribute("pagamento.resultado", existente.resultado.value)
                span.set_attribute("pagamento.ja_registrado", True)
                _logger.info(
                    "pagamento.ja_registrado",
                    extra={
                        "evento": "pagamento.ja_registrado",
                        "pedido_id": entrada.pedido_id,
                        "pagamento_id": existente.id,
                        "resultado": existente.resultado.value,
                    },
                )
                return self._resposta(existente, motivo="pagamento-ja-registrado")

            try:
                autorizacao = self._provedor.autorizar(
                    SolicitacaoAutorizacao(
                        pedido_id=entrada.pedido_id,
                        valor=entrada.valor,
                        moeda=entrada.moeda,
                        token=entrada.token,
                    )
                )
            except Exception as erro:
                span.record_exception(erro)
                span.set_status(Status(StatusCode.ERROR, "provedor-indisponivel"))
                _logger.error(
                    "pagamento.provedor_indisponivel",
                    extra={
                        "evento": "pagamento.provedor_indisponivel",
                        "pedido_id": entrada.pedido_id,
                    },
                    exc_info=True,
                )
                raise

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
                span.set_attribute("pagamento.resultado", concorrente.resultado.value)
                span.set_attribute("pagamento.ja_registrado", True)
                _logger.info(
                    "pagamento.ja_registrado",
                    extra={
                        "evento": "pagamento.ja_registrado",
                        "pedido_id": entrada.pedido_id,
                        "pagamento_id": concorrente.id,
                        "resultado": concorrente.resultado.value,
                    },
                )
                return self._resposta(concorrente, motivo="pagamento-ja-registrado")

            span.set_attribute("pagamento.id", registrado.id)
            span.set_attribute("pagamento.resultado", registrado.resultado.value)
            span.set_attribute("pagamento.motivo", autorizacao.motivo)
            if registrado.resultado is ResultadoPagamento.APROVADO:
                _logger.info(
                    "pagamento.aprovado",
                    extra={
                        "evento": "pagamento.aprovado",
                        "pedido_id": registrado.pedido_id,
                        "pagamento_id": registrado.id,
                        "resultado": registrado.resultado.value,
                        "motivo": autorizacao.motivo,
                    },
                )
            else:
                _logger.warning(
                    "pagamento.recusado",
                    extra={
                        "evento": "pagamento.recusado",
                        "pedido_id": registrado.pedido_id,
                        "pagamento_id": registrado.id,
                        "resultado": registrado.resultado.value,
                        "motivo": autorizacao.motivo,
                    },
                )
                span.set_status(Status(StatusCode.ERROR, "pagamento-recusado"))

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
                span.record_exception(erro)
                span.set_status(Status(StatusCode.ERROR, "publicacao-indisponivel"))
                _logger.error(
                    "pagamento.publicacao_indisponivel",
                    extra={
                        "evento": "pagamento.publicacao_indisponivel",
                        "pedido_id": registrado.pedido_id,
                        "pagamento_id": registrado.id,
                        "resultado": registrado.resultado.value,
                    },
                    exc_info=True,
                )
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
