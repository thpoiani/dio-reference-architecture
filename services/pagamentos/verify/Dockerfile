FROM python:3.14-slim
WORKDIR /verificacao
RUN pip install --no-cache-dir grpcio==1.85.4 protobuf==7.35.1
COPY src/pagamentos/__init__.py ./pagamentos/__init__.py
COPY src/pagamentos/grpc ./pagamentos/grpc
COPY verify/verificar.py ./
CMD ["python", "verificar.py"]
