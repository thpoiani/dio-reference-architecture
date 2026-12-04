FROM python:3.14-slim AS build
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir --target=/deps -r requirements.txt \
    && rm -rf /usr/local/lib/python3.14/site-packages/pip* \
       /usr/local/lib/python3.14/site-packages/setuptools* \
       /usr/local/lib/python3.14/ensurepip/_bundled
COPY pyproject.toml ./
COPY src ./src
RUN python -m compileall -q src

FROM gcr.io/distroless/python3-debian13:nonroot
WORKDIR /app
ENV PYTHONPATH=/deps:/app/src \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    LD_LIBRARY_PATH=/usr/local/lib \
    PATH=/deps/bin:/usr/local/bin:/usr/bin:/bin \
    PORT=8000
COPY --from=build /usr/local/bin/python /usr/local/bin/python
COPY --from=build /usr/local/bin/python3 /usr/local/bin/python3
COPY --from=build /usr/local/bin/python3.14 /usr/local/bin/python3.14
COPY --from=build /usr/local/lib/libpython3.14.so.1.0 /usr/local/lib/libpython3.14.so.1.0
COPY --from=build /usr/local/lib/python3.14 /usr/local/lib/python3.14
COPY --from=build /deps /deps
COPY --from=build /app/pyproject.toml ./pyproject.toml
COPY --from=build /app/src ./src
COPY healthcheck.py ./healthcheck.py
USER 65532:65532
EXPOSE 8000 50052
ENTRYPOINT []
# Auto-instrumentação zero-code: o launcher injeta sitecustomize, carrega os
# instrumentors (FastAPI, gRPC, psycopg, urllib) e reexecuta o app.
CMD ["opentelemetry-instrument", "python", "-m", "pagamentos.main"]
