"""Bootstrap idempotente do Superset da Live 02.

Cria a conexão Trino, os datasets gold e um dashboard simples de funil e
reconciliação. As credenciais e o dashboard são apenas do laboratório.
"""

from __future__ import annotations

import json
import os

from superset.app import create_app

app = create_app()

TRINO_URI = os.environ.get("TRINO_URI", "trino://dbt@trino:8080/iceberg")
DATABASE_NAME = "Trino Lakehouse"


def chart_params(dataset, columns, order_by):
    return {
        "adhoc_filters": [],
        "all_columns": columns,
        "column_config": {},
        "datasource": f"{dataset.id}__table",
        "include_search": False,
        "metrics": [],
        "order_by_cols": order_by,
        "percent_metrics": [],
        "query_mode": "raw",
        "row_limit": 100,
        "server_page_length": 10,
        "show_cell_bars": True,
        "table_timestamp_format": "smart_date",
        "time_grain_sqla": "P1D",
        "time_range": "No filter",
        "url_params": {},
        "viz_type": "table",
    }


with app.app_context():
    from superset import db
    from superset.connectors.sqla.models import SqlaTable
    from superset.models.core import Database
    from superset.models.dashboard import Dashboard
    from superset.models.slice import Slice

    database = (
        db.session.query(Database)
        .filter_by(database_name=DATABASE_NAME)
        .one_or_none()
    )
    if database is None:
        database = Database(
            database_name=DATABASE_NAME,
            sqlalchemy_uri=TRINO_URI,
            expose_in_sqllab=True,
            allow_ctas=False,
            allow_cvas=False,
            allow_dml=False,
            allow_run_async=False,
        )
        db.session.add(database)
        db.session.commit()
        print(f"superset-bootstrap: database {DATABASE_NAME} criado")
    else:
        database.sqlalchemy_uri = TRINO_URI
        db.session.commit()

    def ensure_dataset(schema, table_name):
        dataset = (
            db.session.query(SqlaTable)
            .filter_by(
                table_name=table_name,
                schema=schema,
                database_id=database.id,
            )
            .one_or_none()
        )
        if dataset is None:
            dataset = SqlaTable(
                table_name=table_name,
                schema=schema,
                database=database,
            )
            db.session.add(dataset)
            db.session.commit()
        dataset.fetch_metadata()
        db.session.commit()
        return dataset

    funil = ensure_dataset("gold", "funil_pedidos")
    reconciliacao = ensure_dataset("gold", "reconciliacao_pagamentos")

    def ensure_chart(name, dataset, params):
        chart = (
            db.session.query(Slice)
            .filter_by(slice_name=name, datasource_id=dataset.id)
            .one_or_none()
        )
        if chart is None:
            chart = Slice(
                slice_name=name,
                datasource_id=dataset.id,
                datasource_type="table",
                datasource_name=dataset.table_name,
                viz_type=params["viz_type"],
                params=json.dumps(params),
            )
            db.session.add(chart)
            db.session.commit()
        else:
            chart.params = json.dumps(params)
            chart.viz_type = params["viz_type"]
            db.session.commit()
        return chart

    funil_chart = ensure_chart(
        "Funil por produto",
        funil,
        chart_params(
            funil,
            ["produto_id", "pedidos", "criados", "concluidos", "cancelados"],
            ['["pedidos", false]'],
        ),
    )
    reconciliacao_chart = ensure_chart(
        "Reconciliação de pagamentos",
        reconciliacao,
        chart_params(
            reconciliacao,
            [
                "pedidos",
                "com_pagamento",
                "sem_pagamento",
                "concluidos_sem_pagamento",
            ],
            [],
        ),
    )

    position = {
        "DASHBOARD_VERSION_KEY": "v2",
        "ROOT_ID": {
            "type": "ROOT",
            "id": "ROOT_ID",
            "children": ["GRID_ID"],
            "parents": [],
        },
        "GRID_ID": {
            "type": "GRID",
            "id": "GRID_ID",
            "children": ["ROW-funil", "ROW-reconciliacao"],
            "parents": ["ROOT_ID"],
        },
        "ROW-funil": {
            "type": "ROW",
            "id": "ROW-funil",
            "children": ["CHART-funil"],
            "parents": ["ROOT_ID", "GRID_ID"],
            "meta": {"background": "BACKGROUND_TRANSPARENT"},
        },
        "CHART-funil": {
            "type": "CHART",
            "id": "CHART-funil",
            "children": [],
            "parents": ["ROOT_ID", "GRID_ID", "ROW-funil"],
            "meta": {
                "chartId": funil_chart.id,
                "height": 50,
                "width": 12,
                "sliceName": funil_chart.slice_name,
            },
        },
        "ROW-reconciliacao": {
            "type": "ROW",
            "id": "ROW-reconciliacao",
            "children": ["CHART-reconciliacao"],
            "parents": ["ROOT_ID", "GRID_ID"],
            "meta": {"background": "BACKGROUND_TRANSPARENT"},
        },
        "CHART-reconciliacao": {
            "type": "CHART",
            "id": "CHART-reconciliacao",
            "children": [],
            "parents": ["ROOT_ID", "GRID_ID", "ROW-reconciliacao"],
            "meta": {
                "chartId": reconciliacao_chart.id,
                "height": 50,
                "width": 12,
                "sliceName": reconciliacao_chart.slice_name,
            },
        },
    }

    dashboard = (
        db.session.query(Dashboard)
        .filter_by(slug="live-02-funil-reconciliacao")
        .one_or_none()
    )
    if dashboard is None:
        dashboard = Dashboard(
            dashboard_title="Live 02 — Funil e Reconciliação",
            slug="live-02-funil-reconciliacao",
            published=True,
            description=(
                "Funil de pedidos por produto e cobertura de pagamento a partir "
                "das camadas gold do lakehouse."
            ),
        )
        db.session.add(dashboard)

    dashboard.position_json = json.dumps(position)
    dashboard.json_metadata = json.dumps(
        {
            "chart_configuration": {},
            "global_chart_configuration": {
                "scope": {"rootPath": ["ROOT_ID"], "excluded": []},
                "global_chart_configuration": {},
            },
            "native_filter_configuration": [],
            "color_scheme": "",
            "refresh_frequency": 0,
            "expanded_slices": {},
            "default_filters": "{}",
        }
    )
    db.session.commit()

    print(
        "superset-bootstrap: ok "
        f"(database={database.id}, funil={funil.id}, reconciliacao={reconciliacao.id}, "
        f"dashboard={dashboard.id})"
    )
