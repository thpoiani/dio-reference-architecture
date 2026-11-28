from pagamentos.api import (
    PagamentoOutput,
    ReconhecerResultadoInput,
    ReconhecerResultadoOutput,
    ResultadoInvalido,
)
from pagamentos.domain import ResultadoPagamento

from pagamentos.infra.http.dtos import WebhookRequest


def para_entrada(request: WebhookRequest) -> ReconhecerResultadoInput:
    if not request.eventoId.strip() or not request.pedidoId.strip():
        raise ResultadoInvalido("eventoId e pedidoId são obrigatórios")
    try:
        resultado = ResultadoPagamento(request.resultado)
    except ValueError as erro:
        raise ResultadoInvalido("resultado deve ser aprovado ou falhado") from erro
    return ReconhecerResultadoInput(
        evento_id=request.eventoId,
        pedido_id=request.pedidoId,
        resultado=resultado,
    )


def para_resposta(
    output: PagamentoOutput | ReconhecerResultadoOutput,
) -> dict[str, str]:
    return {
        "id": output.id,
        "pedidoId": output.pedido_id,
        "resultado": output.resultado.value,
    }
