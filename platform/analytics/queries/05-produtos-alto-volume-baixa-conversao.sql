-- Cenário de decisão: produtos com volume relevante e conversão abaixo de 50%.
SELECT *
FROM (
  SELECT
    produto_id,
    pedidos,
    concluidos,
    cancelados,
    round(1.0 * concluidos / nullif(pedidos, 0), 3) AS taxa_conclusao
  FROM iceberg.gold.funil_pedidos
  WHERE pedidos >= 10
)
WHERE taxa_conclusao < 0.5
ORDER BY taxa_conclusao ASC, pedidos DESC
LIMIT 10;
