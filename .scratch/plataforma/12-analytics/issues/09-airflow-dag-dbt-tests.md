# 09: Airflow, DAG e dbt tests

**What to build:** subir Airflow 3.4 com LocalExecutor e Postgres de metadados; criar o DAG `dbt build` → `gx checkpoint` → `publish Data Docs`, com retries, dependências e execução reproduzível.

**Blocked by:** 08

**Status:** in-progress

- [x] Airflow com LocalExecutor e banco de metadados dedicado.
- [x] DAG com tasks de `dbt build`, qualidade e publicação de Data Docs.
- [x] DAG executa com sucesso a partir de um ambiente limpo.
- [x] UI do Airflow disponível apenas no profile administrativo `127.0.0.1`.
- [x] Limites de memória e concorrência documentados.

## Comments

- Airflow 3.4.0 usa `airflow standalone` (api-server, scheduler, dag-processor e triggerer) com `LocalExecutor` e o banco `airflow` no `analytics-postgres`. A imagem `dio-airflow:local` instala `dbt-trino==1.12.0` e mantém o GX em `/home/airflow/.gx-venv`.
- A DAG `dados_analytics_pipeline` roda `dbt build`, `gx_checkpoint` e `publish_data_docs`, com duas retentativas e `max_active_runs=1`. O `dbt` usa `/opt/airflow/dbt` (mount do projeto) e o GX usa `/opt/quality`.
- Duas execuções manuais terminaram `success` em 2026-12-02 (`manual__2026-12-02T21:28:06` e `21:29:31`); a DAG foi pausada depois para não disparar o agendamento horário durante a validação.
- A UI publica somente em `127.0.0.1:8089`, no profile `orchestration`. A rede `admin`, não-interna e sem rota na borda, existe apenas para o port-forward loopback; o ADR-0025 foi atualizado com ela.
- Limites: Airflow `3g`, `paralelismo=4`, `max_active_tasks_per_dag=2`. O stack completo exige ~4 GB; em hosts menores, parar o Connect/Kafka ao validar a DAG.
- Evidência: `platform/analytics/airflow/`, `platform/analytics/dbt/`, log da DAG em `/opt/airflow/logs/dag_id=dados_analytics_pipeline/`.
