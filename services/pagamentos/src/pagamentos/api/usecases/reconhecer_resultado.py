from datetime import UTC, datetime
from uuid import uuid4

from pagamentos.api.dtos import (
    ReconhecerResultadoInput,
    ReconhecerResultadoOutput,
    para_output,
)
from pagamentos.api.erros import PublicacaoIndisponivel
from pagamentos.domain import (
    EventoPagamento,
    Pagamento,
    PagamentoRepository,
    PublicadorEventos,
    fato_para,
)


class ReconhecerResultado:
    def __init__(
        self,
        repositorio: PagamentoRepository,
        publicador: PublicadorEventos,
    ) -> None:
        self._repositorio = repositorio
        self._publicador = publicador

    def executar(self, entrada: ReconhecerResultadoInput) -> ReconhecerResultadoOutput:
        agora = datetime.now(UTC)
        candidato = Pagamento(
            id=str(uuid4()),
            evento_id=entrada.evento_id,
            pedido_id=entrada.pedido_id,
            resultado=entrada.resultado,
            criado_em=agora,
        )
        pagamento = self._repositorio.registrar_se_ausente(candidato)
        if pagamento is None:
            existente = self._repositorio.buscar_por_evento_id(entrada.evento_id)
            assert existente is not None
            return self._resposta(existente, criado=False)

        evento = EventoPagamento(
            fato=fato_para(pagamento.resultado),
            pagamento_id=pagamento.id,
            pedido_id=pagamento.pedido_id,
            resultado=pagamento.resultado,
            ocorrido_em=agora,
        )
        try:
            self._publicador.publicar(evento)
        except PublicacaoIndisponivel as erro:
            self._repositorio.remover(pagamento.id)
            raise PublicacaoIndisponivel(
                str(erro), resultado=pagamento.resultado
            ) from erro

        return self._resposta(pagamento, criado=True)

    @staticmethod
    def _resposta(
        pagamento: Pagamento, *, criado: bool
    ) -> ReconhecerResultadoOutput:
        output = para_output(pagamento)
        return ReconhecerResultadoOutput(
            id=output.id,
            pedido_id=output.pedido_id,
            resultado=output.resultado,
            criado=criado,
        )
