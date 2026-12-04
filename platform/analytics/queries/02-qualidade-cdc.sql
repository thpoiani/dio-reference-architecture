-- Invariantes de qualidade: a silver tem um registro por id, sem chaves
-- nulas, e todo id distinto do bronze aparece na silver.
SELECT
  (SELECT count(*) FROM iceberg.bronze.pedido_cdc) AS bronze_linhas,
  (SELECT count(DISTINCT id) FROM iceberg.bronze.pedido_cdc) AS bronze_pedidos_unicos,
  (SELECT count(*) FROM (
    SELECT id FROM iceberg.silver.pedido GROUP BY id HAVING count(*) > 1
  )) AS silver_duplicados,
  (SELECT count(*) FROM iceberg.silver.pedido
    WHERE id IS NULL OR referencia IS NULL OR estado IS NULL
  ) AS silver_chaves_nulas,
  (SELECT count(*) FROM (
    SELECT DISTINCT id FROM iceberg.bronze.pedido_cdc
  ) b LEFT JOIN iceberg.silver.pedido s ON s.id = b.id
    WHERE s.id IS NULL
  ) AS bronze_ausentes_silver,
  (SELECT count(*) FROM iceberg.gold.funil_pedidos
    WHERE pedidos < 0 OR concluidos < 0 OR cancelados < 0
  ) AS gold_metricas_invalidas;
