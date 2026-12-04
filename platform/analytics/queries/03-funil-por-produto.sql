-- Funil por produto: volume, estágios e taxas de conclusão/cancelamento.
SELECT
  produto_id,
  pedidos,
  criados,
  concluidos,
  cancelados,
  round(1.0 * concluidos / nullif(pedidos, 0), 3) AS taxa_conclusao,
  round(1.0 * cancelados / nullif(pedidos, 0), 3) AS taxa_cancelamento
FROM iceberg.gold.funil_pedidos
ORDER BY pedidos DESC
LIMIT 10;
