-- Bancos de metadados do analytics.
-- O schema do Polaris precisa existir antes do bootstrap do catálogo.
CREATE USER polaris WITH PASSWORD 'polaris-lab';
CREATE DATABASE polaris OWNER polaris;
\connect polaris
CREATE SCHEMA IF NOT EXISTS polaris_schema AUTHORIZATION polaris;

CREATE USER airflow WITH PASSWORD 'airflow-lab';
CREATE DATABASE airflow OWNER airflow;

CREATE USER superset WITH PASSWORD 'superset-lab';
CREATE DATABASE superset OWNER superset;
