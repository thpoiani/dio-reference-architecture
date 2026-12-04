-- Cobertura de pagamento e pedidos concluídos sem pagamento.
SELECT
  pedidos,
  com_pagamento,
  sem_pagamento,
  concluidos_sem_pagamento,
  round(1.0 * com_pagamento / nullif(pedidos, 0), 3) AS cobertura_pagamento
FROM iceberg.gold.reconciliacao_pagamentos;
