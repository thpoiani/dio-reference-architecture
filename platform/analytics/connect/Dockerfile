# Runtime do Iceberg gerado por build-iceberg-runtime.sh no host (JDK 17/21).
# O build dentro do container estourava o daemon Gradle; o artefato fica local
# em iceberg-runtime/ e não é versionado.
FROM quay.io/debezium/connect:3.7.1.Final

# A imagem Debezium traz todos os conectores; o laboratório só usa MySQL.
# Remover os demais reduz o escaneamento de plugins e o pico de memória.
RUN for d in /kafka/connect/debezium-connector-*; do \
      case "$d" in \
        *debezium-connector-mysql) ;; \
        *) rm -rf "$d" ;; \
      esac; \
    done

COPY iceberg-runtime/lib/ /kafka/connect/iceberg/
