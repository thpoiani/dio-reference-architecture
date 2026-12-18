import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from pagamentos.api import ConsultarPagamento, PagamentoNaoEncontrado
from pagamentos.domain import PagamentoRepository

from pagamentos.infra.http.mappers import para_resposta

_logger = logging.getLogger("pagamentos.http")


def criar_app(repositorio: PagamentoRepository) -> FastAPI:
    app = FastAPI(title="Pagamentos")
    consultar = ConsultarPagamento(repositorio)

    @app.exception_handler(RequestValidationError)
    async def payload_invalido(_request: Request, _erro: RequestValidationError):
        _logger.warning(
            "pagamento.payload_invalido",
            extra={"evento": "pagamento.payload_invalido", "status": 400},
        )
        return JSONResponse(status_code=400, content={"erro": "payload-invalido"})

    @app.exception_handler(PagamentoNaoEncontrado)
    async def nao_encontrado(request: Request, _erro: PagamentoNaoEncontrado):
        _logger.warning(
            "pagamento.nao_encontrado",
            extra={
                "evento": "pagamento.nao_encontrado",
                "pagamento_id": request.path_params.get("pagamento_id"),
                "status": 404,
            },
        )
        return JSONResponse(
            status_code=404, content={"erro": "pagamento-nao-encontrado"}
        )

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/pagamentos/{pagamento_id}")
    def consulta(pagamento_id: str) -> dict[str, str]:
        resposta = para_resposta(consultar.executar(pagamento_id))
        _logger.info(
            "pagamento.consultado",
            extra={
                "evento": "pagamento.consultado",
                "pagamento_id": resposta["id"],
                "resultado": resposta["resultado"],
            },
        )
        return resposta

    return app
