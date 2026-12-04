-- Verifica o volume bruto do CDC, os ids únicos e as camadas derivadas.
SELECT 'bronze_linhas' AS camada, count(*) AS registros FROM iceberg.bronze.pedido_cdc
UNION ALL
SELECT 'bronze_pedidos_unicos', count(DISTINCT id) FROM iceberg.bronze.pedido_cdc
UNION ALL
SELECT 'silver', count(*) FROM iceberg.silver.pedido
UNION ALL
SELECT 'gold_funil', count(*) FROM iceberg.gold.funil_pedidos
UNION ALL
SELECT 'gold_reconciliacao', count(*) FROM iceberg.gold.reconciliacao_pagamentos
ORDER BY camada;
