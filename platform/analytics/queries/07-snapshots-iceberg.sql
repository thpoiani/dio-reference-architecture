-- Histórico de snapshots do Iceberg: prova de commit e frescor da ingestão.
SELECT snapshot_id, committed_at, operation
FROM iceberg.bronze."pedido_cdc$snapshots"
ORDER BY committed_at DESC
LIMIT 10;
