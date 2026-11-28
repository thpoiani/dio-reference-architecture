from pagamentos.api import PagamentoOutput


def para_resposta(output: PagamentoOutput) -> dict[str, str]:
    return {
        "id": output.id,
        "pedidoId": output.pedido_id,
        "resultado": output.resultado.value,
    }
