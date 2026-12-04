with origem as (
  select
    id,
    referencia,
    estado,
    criado_em,
    pagamento_id,
    -- O sink Iceberg é append-only e pode repetir a mesma mudança depois de
    -- um replay/restart. A silver mantém um registro por id, priorizando o
    -- estado mais avançado do ciclo de vida e a presença de pagamento.
    row_number() over (
      partition by id
      order by
        case estado
          when 'COMPLETED' then 4
          when 'CANCELLED' then 4
          when 'VALIDATED' then 3
          when 'CREATED' then 2
          else 1
        end desc,
        case when pagamento_id is not null then 1 else 0 end desc,
        criado_em desc
    ) as rn
  from {{ source('bronze', 'pedido_cdc') }}
)

select
  id,
  referencia,
  estado,
  criado_em,
  pagamento_id,
  -- PII sintética para a demonstração de classificação e masking.
  -- Em produção estes campos viriam do cadastro do cliente, não do pedido.
  concat('cliente-', substr(id, 1, 8), '@example.test') as cliente_email,
  concat(
    '+55 11 9',
    lpad(
      cast(mod(abs(crc32(to_utf8(id))), 100000000) as varchar),
      8,
      '0'
    )
  ) as cliente_telefone
from origem
where rn = 1
