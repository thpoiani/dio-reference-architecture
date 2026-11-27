ARG MYSQL_CONNECTOR_VERSION=9.4.0
ARG MYSQL_CONNECTOR_SHA256=49ed93c8b2bea9cb0929b85a8a28837b191d0f8eac6919fdcef16e36e2cd53b3

FROM docker.io/liquibase/liquibase:5.0.4
ARG MYSQL_CONNECTOR_VERSION
ARG MYSQL_CONNECTOR_SHA256
USER root
ADD https://repo.maven.apache.org/maven2/com/mysql/mysql-connector-j/${MYSQL_CONNECTOR_VERSION}/mysql-connector-j-${MYSQL_CONNECTOR_VERSION}.jar \
    /liquibase/lib/mysql-connector-j-${MYSQL_CONNECTOR_VERSION}.jar
RUN echo "${MYSQL_CONNECTOR_SHA256}  /liquibase/lib/mysql-connector-j-${MYSQL_CONNECTOR_VERSION}.jar" | sha256sum -c - \
    && chmod 0644 /liquibase/lib/mysql-connector-j-${MYSQL_CONNECTOR_VERSION}.jar
USER liquibase:liquibase
