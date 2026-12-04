# Live 03: agente Java do OpenTelemetry baixado no build, com versão e
# checksum fixos. O agente fica no runtime mesmo quando OTEL_SDK_DISABLED=true;
# o override de observabilidade é quem liga a exportação.
FROM curlimages/curl:8.12.1 AS otel-agent

ARG OTEL_JAVAAGENT_VERSION=2.34.0
RUN curl -fsSLo /tmp/opentelemetry-javaagent.jar \
      "https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/download/v${OTEL_JAVAAGENT_VERSION}/opentelemetry-javaagent.jar" \
    && echo "da44154cea128257779c8a782b9651fd7c0c6aa177cd3810f9a867ac8509555d  /tmp/opentelemetry-javaagent.jar" \
      | sha256sum -c -

FROM docker.io/library/maven:3.9.11-eclipse-temurin-21 AS build

WORKDIR /build
COPY pom.xml ./
RUN mvn -B dependency:go-offline
COPY proto ./proto
COPY src ./src
RUN mvn -B -DskipTests package

FROM gcr.io/distroless/java21-debian13:nonroot

WORKDIR /app
COPY --from=build /build/target/pedidos-0.1.0.jar ./app.jar
COPY --from=build /build/target/classes/io/dio/pedidos/infra/healthcheck/Healthcheck.class \
    ./healthcheck/io/dio/pedidos/infra/healthcheck/Healthcheck.class
COPY --from=otel-agent /tmp/opentelemetry-javaagent.jar ./opentelemetry-javaagent.jar
USER 65532:65532
EXPOSE 8080
# O distroless define ENTRYPOINT ["/usr/bin/java", "-jar"]; zerá-lo permite que o
# Compose execute também a classe de healthcheck com `java -cp`, sem shell.
ENTRYPOINT []
CMD ["java", "-javaagent:/app/opentelemetry-javaagent.jar", "-jar", "app.jar"]
