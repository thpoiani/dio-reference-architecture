FROM docker.io/library/maven:3.9.11-eclipse-temurin-21 AS build

WORKDIR /build
COPY pom.xml ./
RUN mvn -B dependency:go-offline
COPY proto ./proto
COPY src ./src
RUN mvn -B -DskipTests package

FROM docker.io/library/eclipse-temurin:21-jre-alpine

WORKDIR /app
COPY --from=build /build/target/pedidos-0.1.0.jar ./app.jar
USER 10001:10001
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
