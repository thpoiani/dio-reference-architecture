#!/bin/sh
set -eu

CONNECT_URL="${CONNECT_URL:-http://kafka-connect:8083}"

until curl -fsS "$CONNECT_URL/" >/dev/null 2>&1; do
  echo "iceberg-sink-init: aguardando Connect em $CONNECT_URL"
  sleep 2
done

if curl -fsS "$CONNECT_URL/connectors/iceberg-sink/status" 2>/dev/null | grep -q '"state":"RUNNING"'; then
  echo "iceberg-sink-init: iceberg-sink já em execução"
  exit 0
fi

curl -fsS -X PUT \
  -H "Content-Type: application/json" \
  --data @/connectors/iceberg-sink.json \
  "$CONNECT_URL/connectors/iceberg-sink/config" >/dev/null

echo "iceberg-sink-init: ok"
