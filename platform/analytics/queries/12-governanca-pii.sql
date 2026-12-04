-- Invariante de governança: a gold não pode expor o e-mail sintético original.
SELECT
  count(*) AS linhas,
  count_if(cliente_email_mascarado LIKE '%***@example.test') AS mascarados,
  count_if(cliente_email_mascarado LIKE 'cliente-%') AS vazamentos
FROM iceberg.gold.pedido_mascarado;
