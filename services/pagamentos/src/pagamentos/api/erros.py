class ResultadoInvalido(ValueError):
    """Entrada que não pode ser reconhecida como resultado de pagamento."""


class PagamentoNaoEncontrado(Exception):
    """Nenhum pagamento reconhecido para o identificador informado."""


class PublicacaoIndisponivel(Exception):
    """Falha técnica na publicação do evento, preservando o resultado da tentativa."""

    def __init__(self, mensagem: str, *, resultado: object | None = None) -> None:
        super().__init__(mensagem)
        self.resultado = resultado
