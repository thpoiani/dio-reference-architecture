#!/usr/bin/env bash
# Sobe o caminho principal + o plano de observabilidade com o log driver
# fluentd habilitado. Requer Docker (runtime principal da Live 03).
set -euo pipefail

ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
if [ -d "$HOME/.docker/bin" ]; then
  # Docker Desktop instala o CLI e o credential helper nesse diretório; sem ele
  # no PATH o build falha ao buscar credenciais.
  export PATH="$HOME/.docker/bin:$PATH"
fi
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

if [ -f "$ROOT/compose.live03.observability.yaml" ]; then
  exec $ENGINE compose \
    -f "$ROOT/compose.live03.observability.yaml" \
    --profile core \
    --profile observability \
    up -d --build "$@"
fi

exec $ENGINE compose \
  -f "$ROOT/compose.yaml" \
  -f "$ROOT/compose.observability.yaml" \
  --profile core \
  --profile observability \
  up -d --build "$@"
