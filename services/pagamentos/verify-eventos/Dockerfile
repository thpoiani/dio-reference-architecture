FROM python:3.14-slim
WORKDIR /verificacao
RUN pip install --no-cache-dir confluent-kafka==2.16.2
COPY verificar.py ./
CMD ["python", "verificar.py"]
