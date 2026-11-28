from pagamentos.api.dtos import PagamentoOutput, para_output
from pagamentos.api.erros import PagamentoNaoEncontrado
from pagamentos.domain import PagamentoRepository


class ConsultarPagamento:
    def __init__(self, repositorio: PagamentoRepository) -> None:
        self._repositorio = repositorio

    def executar(self, pagamento_id: str) -> PagamentoOutput:
        pagamento = self._repositorio.buscar_por_id(pagamento_id)
        if pagamento is None:
            raise PagamentoNaoEncontrado("pagamento não encontrado")
        return para_output(pagamento)
