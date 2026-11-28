FROM python:3.14-slim AS build
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY pyproject.toml ./
COPY src ./src
RUN python -m compileall -q src

FROM python:3.14-slim
WORKDIR /app
ENV PYTHONPATH=/app/src \
    PYTHONUNBUFFERED=1 \
    PORT=8000
RUN groupadd --gid 10001 app \
    && useradd --uid 10001 --gid app --create-home app
COPY --from=build /usr/local/lib/python3.14/site-packages /usr/local/lib/python3.14/site-packages
COPY --from=build /app/pyproject.toml ./pyproject.toml
COPY --from=build /app/src ./src
COPY healthcheck.py ./healthcheck.py
USER 10001:10001
EXPOSE 8000 50052
CMD ["python", "-m", "pagamentos.main"]
