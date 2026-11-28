import os

from fastapi import FastAPI

from pagamentos.infra.http.app import criar_app
from pagamentos.infra.mensageria.noop_publicador_eventos import NoOpPublicadorEventos
from pagamentos.infra.mensageria.publicador_kafka import KafkaPublicadorEventos
from pagamentos.infra.persistence.postgres_pagamento_repository import (
    PostgresPagamentoRepository,
)


def criar_aplicacao() -> FastAPI:
    dsn = os.environ["DATABASE_URL"]
    repositorio = PostgresPagamentoRepository(dsn)
    broker = os.environ.get("KAFKA_BROKER")
    publicador = (
        KafkaPublicadorEventos.para_broker(broker) if broker else NoOpPublicadorEventos()
    )
    return criar_app(repositorio, publicador)
