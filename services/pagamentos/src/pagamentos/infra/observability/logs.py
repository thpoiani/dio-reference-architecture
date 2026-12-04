"""Logs JSON de pagamentos com correlação de trace.

A aplicação escreve uma linha JSON por evento no stdout. O Docker entrega essa
linha ao Fluent Bit, que normaliza `service_name`/`severity_text` antes de
exportar ao OpenObserve. O `trace_id`/`span_id` vêm do span ativo criado pela
auto-instrumentação OTel, então log e trace compartilham o mesmo identificador.
"""

from __future__ import annotations

import logging
import os
import sys

from opentelemetry import trace
from pythonjsonlogger.json import JsonFormatter


class FiltroDeTrace(logging.Filter):
    """Adiciona o trace/span ativo ao registro; vazio fora de uma requisição."""

    def filter(self, record: logging.LogRecord) -> bool:
        contexto = trace.get_current_span().get_span_context()
        if contexto.is_valid:
            record.trace_id = format(contexto.trace_id, "032x")
            record.span_id = format(contexto.span_id, "016x")
        else:
            record.trace_id = None
            record.span_id = None
        return True


def configurar_logs(service_name: str | None = None) -> None:
    servico = service_name or os.environ.get("OTEL_SERVICE_NAME", "pagamentos")
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(
        JsonFormatter(
            "%(message)s %(levelname)s",
            rename_fields={"levelname": "level", "name": "logger"},
            static_fields={"service_name": servico},
            timestamp=True,
        )
    )
    handler.addFilter(FiltroDeTrace())

    raiz = logging.getLogger()
    raiz.handlers = [handler]
    raiz.setLevel(os.environ.get("LOG_LEVEL", "INFO"))

    # O uvicorn instala handlers próprios por padrão; ao desligar o log_config,
    # os loggers dele propagam para o handler JSON da raiz.
    for nome in ("uvicorn", "uvicorn.error", "uvicorn.access"):
        logger = logging.getLogger(nome)
        logger.handlers = []
        logger.propagate = True
