from psycopg import connect
from psycopg.rows import dict_row

from pagamentos.domain import Pagamento, ResultadoPagamento

COLUNAS = "id, evento_id, pedido_id, resultado, criado_em"
CONSULTA_POR_EVENTO = f"SELECT {COLUNAS} FROM pagamento WHERE evento_id = %s"
CONSULTA_POR_ID = f"SELECT {COLUNAS} FROM pagamento WHERE id = %s"


class PostgresPagamentoRepository:
    def __init__(self, dsn: str) -> None:
        self._dsn = dsn

    def buscar_por_evento_id(self, evento_id: str) -> Pagamento | None:
        return self._buscar(CONSULTA_POR_EVENTO, evento_id)

    def buscar_por_id(self, pagamento_id: str) -> Pagamento | None:
        return self._buscar(CONSULTA_POR_ID, pagamento_id)

    def salvar(self, pagamento: Pagamento) -> None:
        with connect(self._dsn) as conexao:
            conexao.execute(self._sql_insercao(), self._parametros(pagamento))

    def registrar_se_ausente(self, pagamento: Pagamento) -> Pagamento | None:
        with connect(self._dsn, row_factory=dict_row) as conexao:
            linha = conexao.execute(
                f"""
                INSERT INTO pagamento (id, evento_id, pedido_id, resultado, criado_em)
                VALUES (%s, %s, %s, %s, %s)
                ON CONFLICT (evento_id) DO NOTHING
                RETURNING {COLUNAS}
                """,
                self._parametros(pagamento),
            ).fetchone()
        return self._para_dominio(linha) if linha else None

    def remover(self, pagamento_id: str) -> None:
        with connect(self._dsn) as conexao:
            conexao.execute("DELETE FROM pagamento WHERE id = %s", (pagamento_id,))

    @staticmethod
    def _sql_insercao() -> str:
        return """
            INSERT INTO pagamento (id, evento_id, pedido_id, resultado, criado_em)
            VALUES (%s, %s, %s, %s, %s)
            """

    @staticmethod
    def _parametros(pagamento: Pagamento) -> tuple:
        return (
            pagamento.id,
            pagamento.evento_id,
            pagamento.pedido_id,
            pagamento.resultado.value,
            pagamento.criado_em,
        )

    def _buscar(self, consulta: str, valor: str) -> Pagamento | None:
        with connect(self._dsn, row_factory=dict_row) as conexao:
            linha = conexao.execute(consulta, (valor,)).fetchone()
        return self._para_dominio(linha) if linha else None

    @staticmethod
    def _para_dominio(linha: dict) -> Pagamento:
        return Pagamento(
            id=linha["id"],
            evento_id=linha["evento_id"],
            pedido_id=linha["pedido_id"],
            resultado=ResultadoPagamento(linha["resultado"]),
            criado_em=linha["criado_em"],
        )
