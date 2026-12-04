-- View de snapshots para freshness. A tabela de metadados usa `$` no nome e
-- não é aceita diretamente por alguns clientes; a view também normaliza a
-- precisão do timestamp exigida pelo Iceberg.
CREATE OR REPLACE VIEW iceberg.bronze.pedido_cdc_snapshots AS
SELECT
  snapshot_id,
  parent_id,
  CAST(committed_at AS timestamp(6) with time zone) AS committed_at,
  operation
FROM iceberg.bronze."pedido_cdc$snapshots";
