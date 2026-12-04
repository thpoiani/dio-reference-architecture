#!/bin/sh
# Gera o runtime oficial do Iceberg Kafka Connect para a imagem do Connect.
# Rode no host com JDK 17 ou 21 e ~6 GB livres:
#   sh platform/analytics/connect/build-iceberg-runtime.sh
#
# O build dentro do container Podman estourava o daemon Gradle; o artefato
# gerado aqui é copiado para a imagem pelo Dockerfile.
set -eu

VERSION="${ICEBERG_VERSION:-1.12.0}"
SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
BUILD_DIR="${ICEBERG_BUILD_DIR:-$(mktemp -d)}"
DEST="$SCRIPT_DIR/iceberg-runtime"

case "$(java -version 2>&1)" in
  *'version "17'*|*'version "21'*) ;;
  *)
    echo "Use JDK 17 ou 21 para buildar o Iceberg." >&2
    exit 1
    ;;
esac

if [ ! -d "$BUILD_DIR/.git" ]; then
  git clone --depth 1 --branch "apache-iceberg-$VERSION" \
    https://github.com/apache/iceberg.git "$BUILD_DIR"
fi

cd "$BUILD_DIR"
GRADLE_OPTS="-Xmx6g -Dorg.gradle.jvmargs=-Xmx6g" \
  ./gradlew :iceberg-kafka-connect:iceberg-kafka-connect-runtime:installDist \
  -x test --no-daemon

rm -rf "$DEST"
mkdir -p "$DEST"
cp -R kafka-connect/kafka-connect-runtime/build/install/iceberg-kafka-connect-runtime/lib "$DEST/"

echo "Runtime do Iceberg copiado para $DEST ($(du -sh "$DEST" | cut -f1))"
