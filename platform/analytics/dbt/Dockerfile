FROM python:3.12-slim

RUN pip install --no-cache-dir dbt-trino==1.12.0

WORKDIR /dbt
COPY . /dbt
RUN chmod +x /dbt/entrypoint.sh

ENTRYPOINT ["/dbt/entrypoint.sh"]
