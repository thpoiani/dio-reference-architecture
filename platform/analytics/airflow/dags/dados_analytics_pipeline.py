"""DAG da Live 02: transformação dbt, qualidade com GX e publicação de Data Docs.

O pipeline é batch: o CDC entrega no bronze em near-real-time; o dbt reconstrói
silver/gold e o Great Expectations valida as invariantes antes de publicar os
Data Docs. A DAG pode ser disparada manualmente na UI do Airflow.
"""

from __future__ import annotations

from datetime import datetime, timedelta

from airflow.providers.standard.operators.bash import BashOperator

from airflow import DAG

DBT_DIR = "/opt/airflow/dbt"
GX_DIR = "/opt/quality"
GX_PYTHON = "/home/airflow/.gx-venv/bin/python"

default_args = {
    "owner": "analytics",
    "retries": 2,
    "retry_delay": timedelta(minutes=1),
}

with DAG(
    dag_id="dados_analytics_pipeline",
    description="dbt build -> Great Expectations -> Data Docs (Live 02)",
    default_args=default_args,
    start_date=datetime(2026, 1, 1),
    schedule="@hourly",
    catchup=False,
    max_active_runs=1,
    tags=["live-02", "analytics", "dbt", "quality"],
) as dag:
    dbt_build = BashOperator(
        task_id="dbt_build",
        bash_command=(
            f"cd {DBT_DIR} && "
            "dbt build --project-dir . --profiles-dir . --no-use-colors"
        ),
    )

    gx_checkpoint = BashOperator(
        task_id="gx_checkpoint",
        bash_command=f"{GX_PYTHON} {GX_DIR}/checkpoint.py",
    )

    publish_data_docs = BashOperator(
        task_id="publish_data_docs",
        bash_command=f"{GX_PYTHON} {GX_DIR}/publish.py",
    )

    dbt_build >> gx_checkpoint >> publish_data_docs
