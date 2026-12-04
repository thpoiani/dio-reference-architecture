#!/usr/bin/env bash
#
# Prova incremental de frescor: cria um pedido e mede o tempo até a linha
# aparecer em iceberg.bronze.pedido_cdc, sem a latência de inicialização do
# CLI do Trino. Usa a API interna `pedidos` e o Trino via HTTP.
#
# Uso:
#   bash scripts/prova-frescor.sh
#   API_URL=http://pedidos-mensageria:8080 bash scripts/prova-frescor.sh
#   FRESHNESS_MAX=15 bash scripts/prova-frescor.sh
#
# Requer core + Kafka Connect ativos. Para a cadeia completa de eventos:
#   docker compose --profile core --profile mensageria up -d
#
set -euo pipefail

API_URL="${API_URL:-http://pedidos:8080}"
API_NETWORK="${API_NETWORK:-dio-interna}"
PRODUTO_ID="${PRODUTO_ID:-prod-01}"
FRESHNESS_MAX="${FRESHNESS_MAX:-15}"
CURL_IMAGE="${CURL_IMAGE:-docker.io/curlimages/curl:8.12.1}"

if [ -n "${CONTAINER_CMD:-}" ]; then
  ENGINE="$CONTAINER_CMD"
else
  ENGINE=""
  for candidato in docker "$HOME/.docker/bin/docker" podman; do
    if command -v "$candidato" >/dev/null 2>&1 || [ -x "$candidato" ]; then
      ENGINE="$candidato"
      break
    fi
  done
fi
[ -n "$ENGINE" ] || { echo "Docker não encontrado. Instale o Docker Desktop." >&2; exit 2; }

need() { command -v "$1" >/dev/null 2>&1 || { echo "comando ausente: $1" >&2; exit 2; }; }
fail() { printf '\nFALHOU: %s\n' "$*" >&2; exit 1; }

find_container() {
  $ENGINE ps --format '{{.Names}}' 2>/dev/null | grep -E -- "$1" | head -1
}

trino_http() {
  local sql="$1" resp uri data
  resp="$($ENGINE exec "$TRINO_CONTAINER" curl -sS -X POST \
    http://localhost:8080/v1/statement \
    -H 'X-Trino-User: demo' \
    -H 'X-Trino-Catalog: iceberg' \
    -H 'X-Trino-Schema: bronze' \
    --data "$sql")"
  while :; do
    data="$(printf '%s' "$resp" | jq -r '.data[0][0] // empty')"
    uri="$(printf '%s' "$resp" | jq -r '.nextUri // empty')"
    if [ -n "$data" ]; then
      printf '%s\n' "$data"
      return
    fi
    [ -n "$uri" ] || { printf '\n'; return; }
    resp="$($ENGINE exec "$TRINO_CONTAINER" curl -sS "$uri")"
  done
}

need jq
need awk

TRINO_CONTAINER="$(find_container '-trino-1$')"
PEDIDOS_CONTAINER="$(find_container '-pedidos-1$')"
for _tentativa in 1 2 3 4 5; do
  [ -n "$TRINO_CONTAINER" ] && [ -n "$PEDIDOS_CONTAINER" ] && break
  sleep 1
  TRINO_CONTAINER="$(find_container '-trino-1$')"
  PEDIDOS_CONTAINER="$(find_container '-pedidos-1$')"
done
[ -n "$TRINO_CONTAINER" ] || fail "Trino não está rodando. Suba o profile core."
[ -n "$PEDIDOS_CONTAINER" ] || fail "serviço pedidos não está rodando. Suba o profile core."

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

printf '\033[1mProva de frescor — Live 02\033[0m\n'
printf 'API: %s · Produto: %s\n' "$API_URL" "$PRODUTO_ID"
printf 'Janela alvo: até %ss do POST até o bronze\n\n' "$FRESHNESS_MAX"

ANTES="$(trino_http 'SELECT max(committed_at) FROM iceberg.bronze.pedido_cdc_snapshots')"
printf 'Snapshot antes: %s\n' "$ANTES"

INICIO="$(date +%s)"
STATUS="$($ENGINE run --rm --network "$API_NETWORK" -v "$TMP_DIR:/tmp/demo:rw" \
  "$CURL_IMAGE" -sS -o /tmp/demo/body -D /tmp/demo/headers -w '%{http_code}' \
  -X POST "$API_URL/pedidos" \
  -H 'content-type: application/json' \
  -d "{\"produtoId\":\"$PRODUTO_ID\"}")"
BODY="$(cat "$TMP_DIR/body")"
PEDIDO_ID="$(printf '%s' "$BODY" | jq -r '.id // empty')"
[ "$STATUS" = "202" ] || fail "POST devolveu $STATUS: $BODY"
[ -n "$PEDIDO_ID" ] || fail "resposta sem pedidoId"
printf 'POST: HTTP %s · pedidoId=%s\n' "$STATUS" "$PEDIDO_ID"

LINHA=0
while [ $((SECONDS - INICIO)) -lt 60 ]; do
  LINHA="$(trino_http "SELECT count(*) FROM iceberg.bronze.pedido_cdc WHERE id='$PEDIDO_ID'")"
  [ "$LINHA" = "1" ] && break
  sleep 1
done
FIM="$(date +%s)"
DECORRIDO=$((FIM - INICIO))
[ "$LINHA" = "1" ] || fail "pedido não apareceu no bronze em 60s"

DEPOIS="$(trino_http 'SELECT max(committed_at) FROM iceberg.bronze.pedido_cdc_snapshots')"
FRESCOR="$(trino_http "SELECT date_diff('second', max(committed_at), now()) FROM iceberg.bronze.pedido_cdc_snapshots")"

printf '\nBronze: pedido encontrado em %ss\n' "$DECORRIDO"
printf 'Snapshot depois: %s\n' "$DEPOIS"
printf 'Frescor no momento da consulta: %ss desde o último commit\n' "$FRESCOR"

if [ "$DECORRIDO" -gt "$FRESHNESS_MAX" ]; then
  printf '\n\033[1;33mAtenção:\033[0m %ss ficou acima da janela alvo de %ss.\n' \
    "$DECORRIDO" "$FRESHNESS_MAX"
  exit 1
fi

printf '\n\033[1;32mDentro da janela near-real-time: %ss (alvo até %ss).\033[0m\n' \
  "$DECORRIDO" "$FRESHNESS_MAX"
