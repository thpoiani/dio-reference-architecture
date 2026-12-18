ARG LIQUIBASE_NEO4J_VERSION=5.0.4.1
ARG LIQUIBASE_NEO4J_SHA256=7ea961d4ca1f3e426dddc7a17a678d6a47cad845445e6e556e23c2c68d31c04c

FROM docker.io/library/neo4j:5.26.34-community AS neo4j
ARG LIQUIBASE_NEO4J_VERSION
ARG LIQUIBASE_NEO4J_SHA256
USER root
ADD https://github.com/liquibase/liquibase-neo4j/releases/download/v${LIQUIBASE_NEO4J_VERSION}/liquibase-neo4j-${LIQUIBASE_NEO4J_VERSION}-full.jar \
    /var/lib/neo4j/plugins/liquibase-neo4j-${LIQUIBASE_NEO4J_VERSION}-full.jar
RUN echo "${LIQUIBASE_NEO4J_SHA256}  /var/lib/neo4j/plugins/liquibase-neo4j-${LIQUIBASE_NEO4J_VERSION}-full.jar" | sha256sum -c - \
    && chmod 0644 /var/lib/neo4j/plugins/liquibase-neo4j-${LIQUIBASE_NEO4J_VERSION}-full.jar
USER neo4j

FROM docker.io/liquibase/liquibase:5.0.4 AS liquibase
ARG LIQUIBASE_NEO4J_VERSION
USER root
COPY --from=neo4j /var/lib/neo4j/plugins/liquibase-neo4j-${LIQUIBASE_NEO4J_VERSION}-full.jar \
    /liquibase/lib/liquibase-neo4j-${LIQUIBASE_NEO4J_VERSION}-full.jar
RUN chmod 0644 /liquibase/lib/liquibase-neo4j-${LIQUIBASE_NEO4J_VERSION}-full.jar
USER liquibase:liquibase
