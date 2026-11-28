from fastapi import FastAPI, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from pagamentos.api import (
    ConsultarPagamento,
    PagamentoNaoEncontrado,
    PublicacaoIndisponivel,
    ReconhecerResultado,
    ReconhecerResultadoOutput,
    ResultadoInvalido,
    para_output,
)
from pagamentos.domain import PagamentoRepository, PublicadorEventos

from pagamentos.infra.http.dtos import WebhookRequest
from pagamentos.infra.http.mappers import para_entrada, para_resposta


def criar_app(
    repositorio: PagamentoRepository,
    publicador: PublicadorEventos,
) -> FastAPI:
    app = FastAPI(title="Pagamentos")
    reconhecer = ReconhecerResultado(repositorio, publicador)
    consultar = ConsultarPagamento(repositorio)

    async def responder_payload_invalido() -> JSONResponse:
        return JSONResponse(status_code=400, content={"erro": "payload-invalido"})

    @app.exception_handler(RequestValidationError)
    async def payload_invalido(_request: Request, _erro: RequestValidationError):
        return await responder_payload_invalido()

    @app.exception_handler(ResultadoInvalido)
    async def resultado_invalido(_request: Request, _erro: ResultadoInvalido):
        return await responder_payload_invalido()

    @app.exception_handler(PagamentoNaoEncontrado)
    async def nao_encontrado(_request: Request, _erro: PagamentoNaoEncontrado):
        return JSONResponse(
            status_code=404, content={"erro": "pagamento-nao-encontrado"}
        )

    @app.exception_handler(PublicacaoIndisponivel)
    async def publicacao_indisponivel(
        _request: Request, erro: PublicacaoIndisponivel
    ):
        conteudo: dict[str, str] = {"erro": "publicacao-indisponivel"}
        if erro.resultado is not None:
            conteudo["resultado"] = getattr(erro.resultado, "value", str(erro.resultado))
        return JSONResponse(status_code=503, content=conteudo)

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/webhooks/pagamentos", status_code=201)
    def webhook(request: WebhookRequest, response: Response) -> dict[str, str]:
        resultado: ReconhecerResultadoOutput = reconhecer.executar(
            para_entrada(request)
        )
        if resultado.criado:
            response.headers["Location"] = f"/pagamentos/{resultado.id}"
        else:
            response.status_code = 200
        return para_resposta(resultado)

    @app.get("/pagamentos/{pagamento_id}")
    def consulta(pagamento_id: str) -> dict[str, str]:
        return para_resposta(consultar.executar(pagamento_id))

    return app
