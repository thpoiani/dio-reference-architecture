from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from pagamentos.api import ConsultarPagamento, PagamentoNaoEncontrado
from pagamentos.domain import PagamentoRepository

from pagamentos.infra.http.mappers import para_resposta


def criar_app(repositorio: PagamentoRepository) -> FastAPI:
    app = FastAPI(title="Pagamentos")
    consultar = ConsultarPagamento(repositorio)

    @app.exception_handler(RequestValidationError)
    async def payload_invalido(_request: Request, _erro: RequestValidationError):
        return JSONResponse(status_code=400, content={"erro": "payload-invalido"})

    @app.exception_handler(PagamentoNaoEncontrado)
    async def nao_encontrado(_request: Request, _erro: PagamentoNaoEncontrado):
        return JSONResponse(
            status_code=404, content={"erro": "pagamento-nao-encontrado"}
        )

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/pagamentos/{pagamento_id}")
    def consulta(pagamento_id: str) -> dict[str, str]:
        return para_resposta(consultar.executar(pagamento_id))

    return app
