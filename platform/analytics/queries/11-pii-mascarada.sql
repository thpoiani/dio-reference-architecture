-- Contraste entre PII classificada na silver e a versão mascarada na gold.
SELECT
  p.id,
  p.cliente_email AS silver_email,
  g.cliente_email_mascarado AS gold_email,
  p.cliente_telefone AS silver_telefone,
  g.cliente_telefone_mascarado AS gold_telefone
FROM iceberg.silver.pedido p
JOIN iceberg.gold.pedido_mascarado g ON g.id = p.id
ORDER BY p.id
LIMIT 5;
