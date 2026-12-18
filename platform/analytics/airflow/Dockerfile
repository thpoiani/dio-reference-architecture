FROM apache/airflow:3.4.0

USER root

RUN apt-get update \
  && apt-get install -y --no-install-recommends curl jq \
  && rm -rf /var/lib/apt/lists/*

# Airflow 3.4 usa SimpleAuthManager: simple_auth_manager_users define
# usuário:role e a senha fica no arquivo JSON abaixo. Fixamos a senha local
# `admin-lab` para o laboratório e evitamos a senha aleatória gerada no boot.
RUN printf '{"admin":"admin-lab"}\n' > /opt/airflow/simple_auth_manager_passwords.json.generated \
  && chown airflow /opt/airflow/simple_auth_manager_passwords.json.generated

USER airflow

# dbt roda no ambiente do Airflow; o GX fica em um venv separado para não
# compartilhar dependências com o dbt/Airflow.
RUN pip install --no-cache-dir dbt-trino==1.12.0

RUN python -m venv /home/airflow/.gx-venv \
  && /home/airflow/.gx-venv/bin/pip install --no-cache-dir \
    great_expectations==1.25.0 \
    sqlalchemy-trino==0.5.0 \
    trino==0.340.0 \
    boto3==1.40.0
