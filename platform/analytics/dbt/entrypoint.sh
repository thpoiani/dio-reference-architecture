#!/bin/sh
set -eu

python /dbt/wait.py

if [ "$#" -eq 0 ]; then
  dbt build --project-dir /dbt --profiles-dir /dbt
  exit 0
fi

COMMAND="$1"
shift
dbt "$COMMAND" --project-dir /dbt --profiles-dir /dbt "$@"
