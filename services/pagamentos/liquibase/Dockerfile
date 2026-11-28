ARG POSTGRES_DRIVER_VERSION=42.7.15
ARG POSTGRES_DRIVER_SHA256=9776fca62dfc84f312d5c1aff9791f6f3cf56d518a8eca4a3a8dca7a95ef8881

FROM docker.io/liquibase/liquibase:5.0.4
ARG POSTGRES_DRIVER_VERSION
ARG POSTGRES_DRIVER_SHA256
USER root
ADD https://repo1.maven.org/maven2/org/postgresql/postgresql/${POSTGRES_DRIVER_VERSION}/postgresql-${POSTGRES_DRIVER_VERSION}.jar \
    /liquibase/lib/postgresql-${POSTGRES_DRIVER_VERSION}.jar
RUN echo "${POSTGRES_DRIVER_SHA256}  /liquibase/lib/postgresql-${POSTGRES_DRIVER_VERSION}.jar" | sha256sum -c - \
    && chmod 0644 /liquibase/lib/postgresql-${POSTGRES_DRIVER_VERSION}.jar
USER liquibase:liquibase
