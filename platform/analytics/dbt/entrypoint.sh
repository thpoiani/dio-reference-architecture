#!/bin/sh
set -eu

python /dbt/wait.py
dbt build --project-dir /dbt --profiles-dir /dbt
