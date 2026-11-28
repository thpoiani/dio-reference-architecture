FROM python:3.14-slim
WORKDIR /verificacao
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY verificar.py ./
CMD ["python", "verificar.py"]
