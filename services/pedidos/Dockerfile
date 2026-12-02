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
USER 65532:65532
EXPOSE 8080
# O distroless define ENTRYPOINT ["/usr/bin/java", "-jar"]; zerá-lo permite que o
# Compose execute também a classe de healthcheck com `java -cp`, sem shell.
ENTRYPOINT []
CMD ["java", "-jar", "app.jar"]
