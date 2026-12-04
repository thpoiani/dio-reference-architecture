#!/usr/bin/env python
"""Checkpoint de qualidade das camadas silver/gold no Trino.

Executado pelo Airflow depois do `dbt build`. As suites cobrem chaves,
domínios de estado, métricas não negativas e frescor do snapshot Iceberg.
O processo sai com código != 0 quando uma expectativa crítica falha, o que
derruba a task e impede a publicação dos Data Docs.
"""

from __future__ import annotations

import os
import sys
from datetime import datetime, timedelta, timezone

import great_expectations as gx
from great_expectations.checkpoint import Checkpoint
from great_expectations.checkpoint.actions import UpdateDataDocsAction
from great_expectations.core.expectation_suite import ExpectationSuite
from great_expectations.core.validation_definition import ValidationDefinition

GX_ROOT = os.environ.get("GX_ROOT", "/opt/quality")
TRINO_URI = os.environ.get("GX_TRINO_URI", "trino://dbt@trino:8080/iceberg")
FRESHNESS_HOURS = int(os.environ.get("GX_FRESHNESS_HOURS", "24"))


def get_or_add_datasource(context):
    try:
        return context.data_sources.get("trino")
    except Exception:  # noqa: BLE001 - bootstrap idempotente do datasource
        return context.data_sources.add_sql(name="trino", connection_string=TRINO_URI)


def get_or_add_asset(datasource, name, schema, table):
    try:
        return datasource.get_asset(name)
    except Exception:  # noqa: BLE001 - bootstrap idempotente do asset
        return datasource.add_table_asset(
            name=name, table_name=table, schema_name=schema
        )


def get_or_add_batch_definition(asset, name):
    try:
        return asset.get_batch_definition(name)
    except Exception:  # noqa: BLE001 - bootstrap idempotente da batch definition
        return asset.add_batch_definition_whole_table(name)


def main() -> int:
    context = gx.get_context(mode="file", project_root_dir=GX_ROOT)
    datasource = get_or_add_datasource(context)

    pedido = get_or_add_asset(datasource, "pedido", "silver", "pedido")
    funil = get_or_add_asset(datasource, "funil_pedidos", "gold", "funil_pedidos")
    reconciliacao = get_or_add_asset(
        datasource, "reconciliacao_pagamentos", "gold", "reconciliacao_pagamentos"
    )
    pedido_mascarado = get_or_add_asset(
        datasource, "pedido_mascarado", "gold", "pedido_mascarado"
    )
    snapshots = get_or_add_asset(
        datasource, "bronze_snapshots", "bronze", "pedido_cdc_snapshots"
    )

    suite_pedido = context.suites.add_or_update(
        ExpectationSuite(
            name="silver_pedido",
            expectations=[
                gx.expectations.ExpectTableRowCountToBeBetween(min_value=1),
                gx.expectations.ExpectColumnValuesToNotBeNull(column="id"),
                gx.expectations.ExpectColumnValuesToBeUnique(column="id"),
                gx.expectations.ExpectColumnValuesToNotBeNull(column="referencia"),
                gx.expectations.ExpectColumnValuesToBeInSet(
                    column="estado",
                    value_set=["CREATED", "VALIDATED", "COMPLETED", "CANCELLED"],
                ),
            ],
        )
    )

    suite_funil = context.suites.add_or_update(
        ExpectationSuite(
            name="gold_funil_pedidos",
            expectations=[
                gx.expectations.ExpectTableRowCountToBeBetween(min_value=1),
                gx.expectations.ExpectColumnValuesToNotBeNull(column="produto_id"),
                gx.expectations.ExpectColumnValuesToBeUnique(column="produto_id"),
                gx.expectations.ExpectColumnValuesToBeBetween(
                    column="pedidos", min_value=0
                ),
                gx.expectations.ExpectColumnValuesToBeBetween(
                    column="concluidos", min_value=0
                ),
                gx.expectations.ExpectColumnValuesToBeBetween(
                    column="cancelados", min_value=0
                ),
            ],
        )
    )

    suite_reconciliacao = context.suites.add_or_update(
        ExpectationSuite(
            name="gold_reconciliacao_pagamentos",
            expectations=[
                gx.expectations.ExpectTableRowCountToBeBetween(min_value=1),
                gx.expectations.ExpectColumnValuesToBeBetween(
                    column="pedidos", min_value=1
                ),
                gx.expectations.ExpectColumnValuesToBeBetween(
                    column="concluidos_sem_pagamento", min_value=0, max_value=0
                ),
            ],
        )
    )

    suite_pii = context.suites.add_or_update(
        ExpectationSuite(
            name="gold_pedido_mascarado",
            expectations=[
                gx.expectations.ExpectTableRowCountToBeBetween(min_value=1),
                gx.expectations.ExpectColumnValuesToNotBeNull(
                    column="cliente_email_mascarado"
                ),
                gx.expectations.ExpectColumnValuesToMatchRegex(
                    column="cliente_email_mascarado",
                    regex=r"^..\*\*\*@example\.test$",
                ),
                gx.expectations.ExpectColumnValuesToMatchRegex(
                    column="cliente_telefone_mascarado",
                    regex=r"^\+55 11 9\d\*\*\*\*\d{4}$",
                ),
                gx.expectations.ExpectColumnValuesToNotMatchRegex(
                    column="cliente_email_mascarado",
                    regex=r"^cliente-",
                ),
            ],
        )
    )

    suite_snapshots = context.suites.add_or_update(
        ExpectationSuite(
            name="bronze_snapshots_frescor",
            expectations=[
                gx.expectations.ExpectColumnMaxToBeBetween(
                    column="committed_at",
                    min_value=datetime.now(timezone.utc)
                    - timedelta(hours=FRESHNESS_HOURS),
                ),
            ],
        )
    )

    validation_definitions = [
        context.validation_definitions.add_or_update(
            ValidationDefinition(
                name="silver_pedido",
                data=get_or_add_batch_definition(pedido, "all"),
                suite=suite_pedido,
            )
        ),
        context.validation_definitions.add_or_update(
            ValidationDefinition(
                name="gold_funil_pedidos",
                data=get_or_add_batch_definition(funil, "all"),
                suite=suite_funil,
            )
        ),
        context.validation_definitions.add_or_update(
            ValidationDefinition(
                name="gold_reconciliacao_pagamentos",
                data=get_or_add_batch_definition(reconciliacao, "all"),
                suite=suite_reconciliacao,
            )
        ),
        context.validation_definitions.add_or_update(
            ValidationDefinition(
                name="gold_pedido_mascarado",
                data=get_or_add_batch_definition(pedido_mascarado, "all"),
                suite=suite_pii,
            )
        ),
        context.validation_definitions.add_or_update(
            ValidationDefinition(
                name="bronze_snapshots_frescor",
                data=get_or_add_batch_definition(snapshots, "all"),
                suite=suite_snapshots,
            )
        ),
    ]

    checkpoint = context.checkpoints.add_or_update(
        Checkpoint(
            name="dados_analytics",
            validation_definitions=validation_definitions,
            actions=[UpdateDataDocsAction(name="update_data_docs")],
        )
    )

    result = checkpoint.run()
    if not result.success:
        print("gx-checkpoint: falhou", file=sys.stderr)
        for run_result in result.run_results.values():
            for validation in run_result.results:
                if not validation.success:
                    print(
                        f"- {validation.expectation_config.type} "
                        f"{validation.expectation_config.kwargs}",
                        file=sys.stderr,
                    )
        return 1

    print(
        "gx-checkpoint: ok "
        f"({len(validation_definitions)} suites, "
        f"{len(result.run_results)} validações)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
