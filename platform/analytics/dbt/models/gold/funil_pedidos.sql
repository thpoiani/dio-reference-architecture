select
  referencia as produto_id,
  count(*) as pedidos,
  count_if(estado = 'CREATED') as criados,
  count_if(estado = 'COMPLETED') as concluidos,
  count_if(estado = 'CANCELLED') as cancelados
from {{ ref('pedido') }}
group by 1
