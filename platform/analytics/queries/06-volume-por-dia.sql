-- Volume por dia de criação do pedido, com conclusão, cancelamento e pagamento.
SELECT
  date(from_iso8601_timestamp(criado_em)) AS dia,
  count(*) AS pedidos,
  count_if(estado = 'COMPLETED') AS concluidos,
  count_if(estado = 'CANCELLED') AS cancelados,
  count_if(pagamento_id IS NOT NULL) AS com_pagamento
FROM iceberg.silver.pedido
GROUP BY 1
ORDER BY dia DESC
LIMIT 14;
