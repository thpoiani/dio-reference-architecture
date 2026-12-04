import os

import uvicorn

from pagamentos.infra.configuration import criar_aplicacao
from pagamentos.infra.observability.logs import configurar_logs

configurar_logs()
app, _servidor_grpc = criar_aplicacao()

if __name__ == "__main__":
    # log_config=None evita que o uvicorn substitua o handler JSON da aplicação.
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=int(os.environ.get("PORT", "8000")),
        log_config=None,
    )
