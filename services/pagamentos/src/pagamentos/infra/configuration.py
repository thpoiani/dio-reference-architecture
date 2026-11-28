import os

import grpc
from fastapi import FastAPI

from pagamentos.api import AutorizarPagamento
from pagamentos.infra.grpc.servidor_autorizacao import criar_servidor
from pagamentos.infra.http.app import criar_app
from pagamentos.infra.http.provedor_http import ProvedorHttp
from pagamentos.infra.mensageria.noop_publicador_eventos import NoOpPublicadorEventos
from pagamentos.infra.mensageria.publicador_kafka import KafkaPublicadorEventos
from pagamentos.infra.persistence.postgres_pagamento_repository import (
    PostgresPagamentoRepository,
)


def criar_aplicacao() -> tuple[FastAPI, grpc.Server]:
    dsn = os.environ["DATABASE_URL"]
    repositorio = PostgresPagamentoRepository(dsn)
    broker = os.environ.get("KAFKA_BROKER")
    publicador = (
        KafkaPublicadorEventos.para_broker(broker) if broker else NoOpPublicadorEventos()
    )
    provedor = ProvedorHttp(os.environ.get("PROVEDOR_URL", "http://provedor-stub:8080"))
    autorizar = AutorizarPagamento(repositorio, publicador, provedor)
    servidor_grpc, _ = criar_servidor(
        autorizar, int(os.environ.get("GRPC_PORT", "50052"))
    )
    servidor_grpc.start()
    return criar_app(repositorio), servidor_grpc
