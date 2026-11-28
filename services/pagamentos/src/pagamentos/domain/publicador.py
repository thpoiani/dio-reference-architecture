from typing import Protocol

from pagamentos.domain.evento import EventoPagamento


class PublicadorEventos(Protocol):
    def publicar(self, evento: EventoPagamento) -> None: ...
