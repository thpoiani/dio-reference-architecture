#!/bin/sh
set -eu

# Bootstrap do catálogo Iceberg no Polaris. Idempotente: 409 em catalog/grants
# já existentes é aceito; o update garante DROP_WITH_PURGE_ENABLED em catálogos
# criados antes desta propriedade.

TOKEN=$(curl --fail-with-body -s \
  http://polaris:8181/api/catalog/v1/oauth/tokens \
  --user "root:s3cr3t" \
  -H "Polaris-Realm: POLARIS" \
  -d grant_type=client_credentials \
  -d scope=PRINCIPAL_ROLE:ALL | jq -r .access_token)

if [ -z "$TOKEN" ] || [ "$TOKEN" = "null" ]; then
  echo "polaris-setup: falha ao obter token"
  exit 1
fi

STORAGE_CONFIG_INFO='{"storageType":"S3","endpoint":"http://minio:9000","endpointInternal":"http://minio:9000","pathStyleAccess":true,"region":"us-east-1","allowedLocations":["s3://lakehouse"]}'
STORAGE_LOCATION='s3://lakehouse'

PAYLOAD='{
  "catalog": {
    "name": "lakehouse",
    "type": "INTERNAL",
    "readOnly": false,
    "properties": {
      "default-base-location": "'$STORAGE_LOCATION'",
      "polaris.config.drop-with-purge.enabled": "true"
    },
    "storageConfigInfo": '$STORAGE_CONFIG_INFO'
  }
}'

code=$(curl -s -o /tmp/catalog.json -w '%{http_code}' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -H "Polaris-Realm: POLARIS" \
  http://polaris:8181/api/management/v1/catalogs \
  -d "$PAYLOAD")

case "$code" in
  200|201|409) ;;
  *) cat /tmp/catalog.json; echo "polaris-setup: catálogo falhou ($code)"; exit 1 ;;
esac

# Atualiza catálogo existente para habilitar purge no DROP TABLE (dbt).
CATALOG=$(curl --fail-with-body -s \
  -H "Authorization: Bearer $TOKEN" \
  -H "Polaris-Realm: POLARIS" \
  http://polaris:8181/api/management/v1/catalogs/lakehouse)

VERSION=$(printf '%s' "$CATALOG" | jq -r '.entityVersion // empty')
if [ -n "$VERSION" ]; then
  PROPS=$(printf '%s' "$CATALOG" | jq '.properties + {"polaris.config.drop-with-purge.enabled":"true"}')
  UPDATE=$(jq -n --argjson v "$VERSION" --argjson p "$PROPS" \
    '{currentEntityVersion:$v,properties:$p}')
  ucode=$(curl -s -o /tmp/update.json -w '%{http_code}' \
    -X PUT \
    -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' \
    -H "Polaris-Realm: POLARIS" \
    http://polaris:8181/api/management/v1/catalogs/lakehouse \
    -d "$UPDATE")
  case "$ucode" in
    200|201|204) ;;
    *) cat /tmp/update.json; echo "polaris-setup: update falhou ($ucode)"; exit 1 ;;
  esac
fi

code=$(curl -s -o /tmp/grant.json -w '%{http_code}' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -H "Polaris-Realm: POLARIS" \
  -X PUT \
  http://polaris:8181/api/management/v1/catalogs/lakehouse/catalog-roles/catalog_admin/grants \
  -d '{"type":"catalog","privilege":"CATALOG_MANAGE_CONTENT"}')

case "$code" in
  200|201|204|409) ;;
  *) cat /tmp/grant.json; echo "polaris-setup: grant falhou ($code)"; exit 1 ;;
esac

echo "polaris-setup: ok"
