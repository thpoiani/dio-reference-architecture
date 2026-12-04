-- Lista operacional: pedidos sem pagamento registrado, mais recentes primeiro.
SELECT id, referencia, estado, criado_em
FROM iceberg.silver.pedido
WHERE pagamento_id IS NULL
ORDER BY criado_em DESC
LIMIT 20;
