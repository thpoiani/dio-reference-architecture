from pagamentos.domain import EventoPagamento


class NoOpPublicadorEventos:
    """Caminho básico do laboratório: nenhum broker é exigido."""

    def publicar(self, evento: EventoPagamento) -> None:
        return None
