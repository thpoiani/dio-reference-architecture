#!/usr/bin/env bash
#
# Demonstração narrada da Live 02: um pedido novo percorre API, MySQL,
# eventos Kafka, CDC, bronze, dbt, silver e gold.
#
# Uso:
#   bash scripts/demo-dados.sh                 # instância que publica eventos
#   bash scripts/demo-dados.sh --edge          # caminho público via Caddy/Kong
#   bash scripts/demo-dados.sh --no-dbt        # para no CDC (não reconstrói gold)
#   bash scripts/demo-dados.sh --produto prod-01
#   COMPOSE_FILE=compose.live02.analytics.yaml bash scripts/demo-dados.sh
#
# Requer o laboratório ativo. Para a demo completa de eventos:
#   docker compose --profile core --profile mensageria up -d
#
set -euo pipefail

API_MODE="${API_MODE:-mensageria}"
PRODUTO_ID="${PRODUTO_ID:-prod-01}"
EXECUTAR_DBT=1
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
if [ -n "${COMPOSE_FILE:-}" ]; then
  COMPOSE="$ENGINE compose -f $COMPOSE_FILE"
elif [ -f compose.yaml ]; then
  COMPOSE="$ENGINE compose"
elif [ -f compose.live02.analytics.yaml ]; then
  COMPOSE="$ENGINE compose -f compose.live02.analytics.yaml"
elif [ -f compose.full.yaml ]; then
  COMPOSE="$ENGINE compose -f compose.full.yaml"
else
  COMPOSE="$ENGINE compose"
fi
KAFKA_TOPIC_EVENTOS="${KAFKA_TOPIC_EVENTOS:-dio.pedidos.v1}"
KAFKA_TOPIC_CDC="${KAFKA_TOPIC_CDC:-cdc.pedidos.pedido}"

while [ "$#" -gt 0 ]; do
  case "$1" in
    --edge) API_MODE="edge" ;;
    --mensageria) API_MODE="mensageria" ;;
    --no-dbt) EXECUTAR_DBT=0 ;;
    --produto)
      shift
      PRODUTO_ID="${1:-}"
      [ -n "$PRODUTO_ID" ] || { echo "--produto exige um id" >&2; exit 2; }
      ;;
    -h|--help)
      sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *)
      echo "opção desconhecida: $1" >&2
      exit 2
      ;;
  esac
  shift
done

if [ "$API_MODE" = "edge" ]; then
  API_NETWORK="${API_NETWORK:-dio-publica}"
  API_URL="${API_URL:-http://caddy:8080}"
  API_LABEL="borda Caddy/Kong (instância base de pedidos)"
else
  API_NETWORK="${API_NETWORK:-dio-interna}"
  API_URL="${API_URL:-http://pedidos-mensageria:8080}"
  API_LABEL="instância pedidos-mensageria (publica eventos no Kafka)"
fi

INICIO="$(date +%s)"
PASSO=0

step() {
  PASSO=$((PASSO + 1))
  local agora
  agora="$(date +%s)"
  printf '\n\033[1;34m[%02d] %s\033[0m  \033[2m(t+%ss)\033[0m\n' \
    "$PASSO" "$*" "$((agora - INICIO))"
}

info() { printf '     %s\n' "$*"; }
detail() { printf '     \033[2m%s\033[0m\n' "$*"; }
fail() {
  printf '\n\033[1;31mFALHOU:\033[0m %s\n' "$*" >&2
  exit 1
}

need() {
  command -v "$1" >/dev/null 2>&1 || fail "comando ausente: $1"
}

find_container() {
  $ENGINE ps --format '{{.Names}}' 2>/dev/null | grep -E -- "$1" | head -1
}

trino_sql() {
  $ENGINE exec "$TRINO_CONTAINER" trino --output-format JSON --execute "$1"
}

trino_field() {
  trino_sql "$1" 2>/dev/null | jq -r "$2" | head -1
}

trino_json() {
  trino_sql "$1" 2>/dev/null | jq -c "$2" | head -1
}

mysql_table() {
  $ENGINE exec -e MYSQL_PWD=pedidos-lab "$MYSQL_CONTAINER" \
    mysql -t -u pedidos pedidos -e "$1"
}

mysql_scalar() {
  $ENGINE exec -e MYSQL_PWD=pedidos-lab "$MYSQL_CONTAINER" \
    mysql -N -B -u pedidos pedidos -e "$1" 2>/dev/null | head -1
}

kafka_read() {
  $ENGINE exec "$KAFKA_CONTAINER" /opt/kafka/bin/kafka-console-consumer.sh \
    --bootstrap-server localhost:9092 \
    --topic "$1" --from-beginning --timeout-ms "${2:-8000}" 2>/dev/null || true
}

kafka_find() {
  # Última mensagem do tópico que contém o identificador do pedido.
  kafka_read "$1" "${2:-8000}" | grep -F "\"$PEDIDO_ID\"" | tail -1
}

api() {
  $ENGINE run --rm --network "$API_NETWORK" \
    -v "$TMP_DIR:/tmp/demo:rw" "$CURL_IMAGE" "$@"
}

dbt_build() {
  local log
  log="$(mktemp)"
  if ! $COMPOSE --profile core run --rm --no-deps dbt >"$log" 2>&1; then
    tail -40 "$log" >&2
    rm -f "$log"
    return 1
  fi
  grep -E 'Completed successfully|Done\. PASS=' "$log" | tail -2 | sed 's/^/     /'
  rm -f "$log"
}

printf '\033[1mDemo de dados — Live 02\033[0m\n'
printf 'API: %s (%s)\n' "$API_URL" "$API_LABEL"
printf 'Produto: %s\n' "$PRODUTO_ID"

need jq
need grep
need awk

step "Pré-requisitos"
MYSQL_CONTAINER="$(find_container '-mysql-1$')"
KAFKA_CONTAINER="$(find_container '-kafka-1$')"
TRINO_CONTAINER="$(find_container '-trino-1$')"
[ -n "$MYSQL_CONTAINER" ] || fail "container MySQL não encontrado. Suba o laboratório (profile core)."
[ -n "$KAFKA_CONTAINER" ] || fail "container Kafka não encontrado. Suba o laboratório (profile core)."
[ -n "$TRINO_CONTAINER" ] || fail "container Trino não encontrado. Suba o laboratório (profile core)."
if [ "$API_MODE" = "mensageria" ]; then
  $ENGINE ps --format '{{.Names}}' | grep -q -- '-pedidos-mensageria-1$' \
    || fail "pedidos-mensageria não está rodando. Suba com --profile core --profile mensageria."
else
  $ENGINE ps --format '{{.Names}}' | grep -q -- '-caddy-1$' \
    || fail "Caddy não está rodando. Suba a borda (profile core)."
fi
info "MySQL: $MYSQL_CONTAINER"
info "Kafka: $KAFKA_CONTAINER"
info "Trino: $TRINO_CONTAINER"
[ "$EXECUTAR_DBT" = 1 ] && info "dbt: habilitado (use --no-dbt para pular)"

step "Baseline antes do novo pedido"
ANTES_BRONZE="$(trino_field 'SELECT count(*) AS n FROM iceberg.bronze.pedido_cdc' '.n' || true)"
ANTES_BRONZE_UNICOS="$(trino_field 'SELECT count(DISTINCT id) AS n FROM iceberg.bronze.pedido_cdc' '.n' || true)"
ANTES_SILVER="$(trino_field 'SELECT count(*) AS n FROM iceberg.silver.pedido' '.n' || true)"
ANTES_FUNIL="$(trino_field "SELECT pedidos AS n FROM iceberg.gold.funil_pedidos WHERE produto_id = '$PRODUTO_ID'" '.n' || true)"
ANTES_RECON="$(trino_field 'SELECT pedidos AS n FROM iceberg.gold.reconciliacao_pagamentos' '.n' || true)"
ANTES_SNAPSHOT="$(trino_field 'SELECT max(committed_at) AS t FROM iceberg.bronze.pedido_cdc_snapshots' '.t' || true)"
info "bronze.pedido_cdc: ${ANTES_BRONZE:-indisponível} linhas / ${ANTES_BRONZE_UNICOS:-?} ids únicos"
info "silver.pedido: ${ANTES_SILVER:-indisponível}"
info "funil $PRODUTO_ID: ${ANTES_FUNIL:-indisponível}"
info "reconciliação: ${ANTES_RECON:-indisponível}"
info "último snapshot: ${ANTES_SNAPSHOT:-indisponível}"

if [ "$EXECUTAR_DBT" = 1 ] && [ -n "$ANTES_BRONZE_UNICOS" ] && [ -n "$ANTES_SILVER" ] \
  && [ "$ANTES_BRONZE_UNICOS" != "$ANTES_SILVER" ]; then
  info "bronze ($ANTES_BRONZE_UNICOS ids) e silver ($ANTES_SILVER) divergem; alinhando o baseline com dbt"
  dbt_build || fail "dbt build inicial falhou"
  ANTES_SILVER="$(trino_field 'SELECT count(*) AS n FROM iceberg.silver.pedido' '.n')"
  ANTES_FUNIL="$(trino_field "SELECT pedidos AS n FROM iceberg.gold.funil_pedidos WHERE produto_id = '$PRODUTO_ID'" '.n' || true)"
  ANTES_RECON="$(trino_field 'SELECT pedidos AS n FROM iceberg.gold.reconciliacao_pagamentos' '.n' || true)"
  info "baseline alinhado: silver=$ANTES_SILVER funil=${ANTES_FUNIL:-?} reconciliação=${ANTES_RECON:-?}"
fi

step "Criando o pedido pela API"
TMP_DIR="$(mktemp -d)"
TMP_HEADERS="$TMP_DIR/headers"
TMP_BODY="$TMP_DIR/body"
trap 'rm -rf "$TMP_DIR"' EXIT
HTTP_STATUS="$(api -sS -o /tmp/demo/body -D /tmp/demo/headers -w '%{http_code}' \
  -X POST "$API_URL/pedidos" \
  -H 'content-type: application/json' \
  -d "{\"produtoId\":\"$PRODUTO_ID\"}")"
LOCATION="$(awk 'tolower($1)=="location:" {print $2}' "$TMP_HEADERS" | tr -d '\r' | tail -1)"
PEDIDO_ID="$(jq -r '.id // empty' "$TMP_BODY")"
[ "$HTTP_STATUS" = "202" ] || fail "esperado 202 Accepted, recebido $HTTP_STATUS: $(cat "$TMP_BODY")"
[ -n "$PEDIDO_ID" ] || fail "a resposta não trouxe o id do pedido"
info "HTTP $HTTP_STATUS Accepted"
info "Location: $LOCATION"
info "pedidoId: $PEDIDO_ID"
detail "$(jq -c . "$TMP_BODY")"

step "Conferindo o mesmo pedido na API"
GET_STATUS="$(api -sS -o /tmp/demo/body -w '%{http_code}' "$API_URL/pedidos/$PEDIDO_ID")"
[ "$GET_STATUS" = "200" ] || fail "GET do pedido devolveu $GET_STATUS"
info "HTTP $GET_STATUS OK"
detail "$(jq -c . "$TMP_BODY")"

step "Conferindo a linha no MySQL operacional"
mysql_table "SELECT id, referencia, estado, pagamento_id, criado_em
FROM pedido
WHERE id = '$PEDIDO_ID';"
ESTADO_DB="$(mysql_scalar "SELECT estado FROM pedido WHERE id = '$PEDIDO_ID'")"
[ "$ESTADO_DB" = "CREATED" ] || fail "estado no MySQL: esperado CREATED, recebido '$ESTADO_DB'"
info "Estado no MySQL: $ESTADO_DB"

step "Procurando o evento de domínio no Kafka ($KAFKA_TOPIC_EVENTOS)"
if [ "$API_MODE" = "edge" ]; then
  info "A rota pública atual aponta para a instância base, que não publica eventos."
  info "Para a demo de eventos, rode sem --edge (instância pedidos-mensageria)."
else
  EVENTO="$(kafka_find "$KAFKA_TOPIC_EVENTOS" 10000 || true)"
  [ -n "$EVENTO" ] || fail "pedido-criado não encontrado em $KAFKA_TOPIC_EVENTOS"
  info "$(printf '%s' "$EVENTO" | jq -c '{type, source, time, data}')"
fi

step "Procurando a mudança no tópico de CDC ($KAFKA_TOPIC_CDC)"
CDC="$(kafka_find "$KAFKA_TOPIC_CDC" 10000 || true)"
[ -n "$CDC" ] || fail "mudança CDC não encontrada em $KAFKA_TOPIC_CDC"
info "$(printf '%s' "$CDC" | jq -c '{id: (.payload.id // .id), referencia: (.payload.referencia // .referencia), estado: (.payload.estado // .estado), deleted: (.payload.__deleted // .__deleted)}')"

step "Aguardando o sink Iceberg materializar no bronze"
LIMITE=$((SECONDS + 60))
BRONZE_ROW=""
while [ "$SECONDS" -lt "$LIMITE" ]; do
  BRONZE_ROW="$(trino_json "SELECT id, referencia, estado, criado_em
    FROM iceberg.bronze.pedido_cdc
    WHERE id = '$PEDIDO_ID'" '{id, referencia, estado, criado_em}')"
  [ -n "$BRONZE_ROW" ] && break
  sleep 2
done
[ -n "$BRONZE_ROW" ] || fail "o pedido não apareceu em iceberg.bronze.pedido_cdc em 60s"
info "bronze: $BRONZE_ROW"

DEPOIS_SNAPSHOT="$(trino_field 'SELECT max(committed_at) AS t FROM iceberg.bronze.pedido_cdc_snapshots' '.t' || true)"
if [ -n "$ANTES_SNAPSHOT" ] && [ "$DEPOIS_SNAPSHOT" != "$ANTES_SNAPSHOT" ]; then
  info "novo snapshot Iceberg: $DEPOIS_SNAPSHOT"
else
  info "snapshot atual: ${DEPOIS_SNAPSHOT:-indisponível}"
fi

if [ "$EXECUTAR_DBT" = 0 ]; then
  step "Fim no CDC"
  info "Pulei o dbt: o pedido está no bronze, mas ainda não aparece em silver/gold."
  info "Rode sem --no-dbt para ver a transformação e o funil."
  printf '\n\033[1;32mDemo de CDC concluída com evidências acima.\033[0m\n'
  exit 0
fi

step "Reconstruindo silver/gold com dbt"
dbt_build || fail "dbt build falhou"

step "Conferindo o pedido na silver"
SILVER_ROW="$(trino_json "SELECT id, referencia, estado, cliente_email, cliente_telefone
  FROM iceberg.silver.pedido
  WHERE id = '$PEDIDO_ID'" '{id, referencia, estado, cliente_email, cliente_telefone}')"
[ -n "$SILVER_ROW" ] || fail "o pedido não apareceu em iceberg.silver.pedido"
info "silver: $SILVER_ROW"

step "Conferindo a PII mascarada na gold"
GOLD_ROW="$(trino_json "SELECT id, cliente_email_mascarado, cliente_telefone_mascarado
  FROM iceberg.gold.pedido_mascarado
  WHERE id = '$PEDIDO_ID'" '{id, cliente_email_mascarado, cliente_telefone_mascarado}')"
[ -n "$GOLD_ROW" ] || fail "o pedido não apareceu em iceberg.gold.pedido_mascarado"
info "gold.pedido_mascarado: $GOLD_ROW"

step "Fechando a conta: bronze, silver e gold"
DEPOIS_BRONZE="$(trino_field 'SELECT count(*) AS n FROM iceberg.bronze.pedido_cdc' '.n')"
DEPOIS_BRONZE_UNICOS="$(trino_field 'SELECT count(DISTINCT id) AS n FROM iceberg.bronze.pedido_cdc' '.n')"
DEPOIS_SILVER="$(trino_field 'SELECT count(*) AS n FROM iceberg.silver.pedido' '.n')"
DEPOIS_FUNIL="$(trino_field "SELECT pedidos AS n FROM iceberg.gold.funil_pedidos WHERE produto_id = '$PRODUTO_ID'" '.n')"
DEPOIS_RECON="$(trino_field 'SELECT pedidos AS n FROM iceberg.gold.reconciliacao_pagamentos' '.n')"
info "bronze: ${ANTES_BRONZE:-?} linhas → $DEPOIS_BRONZE linhas (${ANTES_BRONZE_UNICOS:-?} → $DEPOIS_BRONZE_UNICOS ids únicos)"
info "silver: ${ANTES_SILVER:-?} → $DEPOIS_SILVER"
info "funil $PRODUTO_ID: ${ANTES_FUNIL:-?} → $DEPOIS_FUNIL"
info "reconciliação: ${ANTES_RECON:-?} → $DEPOIS_RECON"

if [ -n "$ANTES_BRONZE_UNICOS" ]; then
  [ "$DEPOIS_BRONZE_UNICOS" -gt "$ANTES_BRONZE_UNICOS" ] || fail "nenhum id novo chegou ao bronze"
fi
if [ -n "$ANTES_SILVER" ]; then
  [ "$DEPOIS_SILVER" -gt "$ANTES_SILVER" ] || fail "a silver não cresceu depois do dbt"
fi
if [ -n "$ANTES_FUNIL" ]; then
  [ "$DEPOIS_FUNIL" -gt "$ANTES_FUNIL" ] || fail "o funil não cresceu para $PRODUTO_ID"
fi
if [ -n "$ANTES_RECON" ]; then
  [ "$DEPOIS_RECON" -gt "$ANTES_RECON" ] || fail "a reconciliação não cresceu"
fi

printf '\n\033[1;32mDemo concluída com evidências acima.\033[0m\n'
printf 'Pedido: %s · Produto: %s · Evento: pedido-criado · CDC: %s\n' \
  "$PEDIDO_ID" "$PRODUTO_ID" "$KAFKA_TOPIC_CDC"
printf 'Próximo passo manual: abra o Superset ou rode `npm run verify:analytics`.\n'
