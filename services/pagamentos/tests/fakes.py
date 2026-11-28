from datetime import UTC, datetime

from pagamentos.api import PublicacaoIndisponivel
from pagamentos.domain import (
    EventoPagamento,
    FatoPagamento,
    Pagamento,
    ResultadoPagamento,
)


class FakePagamentoRepository:
    def __init__(self) -> None:
        self.pagamentos: dict[str, Pagamento] = {}
        self.salvos: list[Pagamento] = []
        self.removidos: list[str] = []

    def buscar_por_evento_id(self, evento_id: str) -> Pagamento | None:
        return next(
            (p for p in self.pagamentos.values() if p.evento_id == evento_id),
            None,
        )

    def buscar_por_id(self, pagamento_id: str) -> Pagamento | None:
        return self.pagamentos.get(pagamento_id)

    def salvar(self, pagamento: Pagamento) -> None:
        self.pagamentos[pagamento.id] = pagamento
        self.salvos.append(pagamento)

    def registrar_se_ausente(self, pagamento: Pagamento) -> Pagamento | None:
        if self.buscar_por_evento_id(pagamento.evento_id) is not None:
            return None
        self.salvar(pagamento)
        return pagamento

    def remover(self, pagamento_id: str) -> None:
        self.pagamentos.pop(pagamento_id, None)
        self.removidos.append(pagamento_id)


class FakePublicadorEventos:
    def __init__(self, falhar: bool = False) -> None:
        self.falhar = falhar
        self.eventos: list[object] = []

    def publicar(self, evento: object) -> None:
        if self.falhar:
            raise PublicacaoIndisponivel("broker indisponível")
        self.eventos.append(evento)


def pagamento_de_exemplo(
    *,
    pagamento_id: str = "pag-1",
    evento_id: str = "evt-1",
    pedido_id: str = "ped-1",
    resultado: ResultadoPagamento = ResultadoPagamento.APROVADO,
) -> Pagamento:
    return Pagamento(
        id=pagamento_id,
        evento_id=evento_id,
        pedido_id=pedido_id,
        resultado=resultado,
        criado_em=datetime(2026, 11, 27, tzinfo=UTC),
    )


def evento_de_exemplo(
    *,
    fato: FatoPagamento = FatoPagamento.PAGAMENTO_APROVADO,
    resultado: ResultadoPagamento = ResultadoPagamento.APROVADO,
) -> EventoPagamento:
    return EventoPagamento(
        fato=fato,
        pagamento_id="pag-1",
        pedido_id="ped-1",
        resultado=resultado,
        ocorrido_em=datetime(2026, 11, 27, 12, 30, tzinfo=UTC),
    )
