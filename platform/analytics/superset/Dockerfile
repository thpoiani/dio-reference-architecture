FROM apache/superset:6.1.0

USER root

RUN uv pip install --python /app/.venv/bin/python --no-cache \
  psycopg2-binary==2.9.11 \
  sqlalchemy-trino==0.5.0 \
  trino==0.340.0

USER superset
