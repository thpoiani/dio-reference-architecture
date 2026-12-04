-- Consistência entre o funil agregado e a silver.
SELECT
  sum(pedidos) AS total_funil,
  count(*) AS produtos
FROM iceberg.gold.funil_pedidos;
