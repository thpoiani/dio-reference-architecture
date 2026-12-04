import time

import trino

while True:
    try:
        connection = trino.dbapi.connect(
            host="trino",
            port=8080,
            user="dbt",
            catalog="iceberg",
            schema="bronze",
        )
        cursor = connection.cursor()
        cursor.execute("SELECT 1 FROM pedido_cdc LIMIT 1")
        cursor.fetchall()
        break
    except Exception as error:  # noqa: BLE001 - retry de inicialização do lab
        print(f"dbt: aguardando iceberg.bronze.pedido_cdc: {error}", flush=True)
        time.sleep(5)
