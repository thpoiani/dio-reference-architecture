import os

import uvicorn

from pagamentos.infra.configuration import criar_aplicacao

app, _servidor_grpc = criar_aplicacao()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", "8000")))
