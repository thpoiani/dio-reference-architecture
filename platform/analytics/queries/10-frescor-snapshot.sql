-- Frescor do lake: último commit e segundos desde ele.
SELECT
  max(committed_at) AS ultimo_commit,
  date_diff('second', max(committed_at), now()) AS segundos_desde_commit
FROM iceberg.bronze."pedido_cdc$snapshots";
