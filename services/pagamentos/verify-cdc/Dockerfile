FROM python:3.14-slim AS build
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir --target=/deps -r requirements.txt \
    && rm -rf /usr/local/lib/python3.14/site-packages/pip* \
       /usr/local/lib/python3.14/site-packages/setuptools* \
       /usr/local/lib/python3.14/ensurepip/_bundled

FROM gcr.io/distroless/python3-debian13:nonroot
WORKDIR /verificacao
ENV PYTHONPATH=/deps \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    LD_LIBRARY_PATH=/usr/local/lib
COPY --from=build /usr/local/bin/python /usr/local/bin/python
COPY --from=build /usr/local/bin/python3 /usr/local/bin/python3
COPY --from=build /usr/local/bin/python3.14 /usr/local/bin/python3.14
COPY --from=build /usr/local/lib/libpython3.14.so.1.0 /usr/local/lib/libpython3.14.so.1.0
COPY --from=build /usr/local/lib/python3.14 /usr/local/lib/python3.14
COPY --from=build /deps /deps
COPY verificar.py ./
USER 65532:65532
ENTRYPOINT []
CMD ["python", "verificar.py"]
