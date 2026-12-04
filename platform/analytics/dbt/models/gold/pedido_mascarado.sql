select
  id,
  referencia,
  estado,
  criado_em,
  pagamento_id,
  concat(
    substr(cliente_email, 1, 2),
    '***',
    substr(cliente_email, strpos(cliente_email, '@'))
  ) as cliente_email_mascarado,
  concat(
    substr(cliente_telefone, 1, 9),
    '****',
    substr(cliente_telefone, length(cliente_telefone) - 3)
  ) as cliente_telefone_mascarado
from {{ ref('pedido') }}
