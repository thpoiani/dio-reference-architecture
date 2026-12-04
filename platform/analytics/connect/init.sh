#!/bin/sh
set -eu

CONNECT_URL="${CONNECT_URL:-http://kafka-connect:8083}"

until curl -fsS "$CONNECT_URL/" >/dev/null 2>&1; do
  echo "connect-init: aguardando Connect em $CONNECT_URL"
  sleep 2
done

if curl -fsS "$CONNECT_URL/connectors/debezium-mysql/status" 2>/dev/null | grep -q '"state":"RUNNING"'; then
  echo "connect-init: debezium-mysql já em execução"
  exit 0
fi

curl -fsS -X PUT \
  -H "Content-Type: application/json" \
  --data @/connectors/debezium-mysql.json \
  "$CONNECT_URL/connectors/debezium-mysql/config" >/dev/null

echo "connect-init: debezium-mysql ok"
