select
  count(*) as pedidos,
  count(pagamento_id) as com_pagamento,
  count(*) - count(pagamento_id) as sem_pagamento,
  count_if(estado = 'COMPLETED' and pagamento_id is null) as concluidos_sem_pagamento
from {{ ref('pedido') }}
