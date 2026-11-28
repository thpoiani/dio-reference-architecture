# 02: Resultado do provedor na jornada

**What to build:** o simulador estende a jornada até pagamentos. Ele envia o Resultado do provedor ao webhook simulado usando o `pedidoId` devolvido por pedidos e consulta o Pagamento reconhecido. O mesmo identificador liga as duas fatias sem que pagamentos passe a conhecer pedidos ou a consumir `pedido-criado`.

**Blocked by:** 01 (Jornada até o Pedido validado)

**Status:** ready-for-agent

- [x] O simulador envia `POST /webhooks/pagamentos` com `eventoId` único, o `pedidoId` da jornada e resultado `aprovado`, recebendo `201` com `id`.
- [x] O simulador consulta `GET /pagamentos/{id}` e confere que o resultado e o `pedidoId` correspondem ao que foi enviado.
- [x] A instância usada é a que publica no Kafka, habilitada pelo profile `mensageria`.
- [x] Nenhum consumidor de `pedido-criado` é adicionado e nenhum contrato de pagamentos é alterado.
- [x] O simulador falha se o webhook ou a consulta não responderem como esperado.
- [x] Testes unitários com `node:test` cobrem a montagem do corpo do webhook e a conferência da consulta, com respostas em memória, antes da implementação.

## Comments

- 2026-11-28: implementado no commit `ce30d05`. `corpoWebhook` envia `eventoId` único, o `pedidoId` devolvido por pedidos e `resultado: aprovado` a `POST /webhooks/pagamentos`, exige `201` com `id`, e a consulta `GET /pagamentos/{id}` precisa devolver o mesmo `pedidoId` e resultado com identificador UUID. A instância usada é `pagamentos-mensageria`, que publica no Kafka e também pertence ao profile `simulacao` para que um único comando baste. Nenhum contrato de pagamentos mudou: `verify-layout.mjs` barra `dio.pedidos.v1`, `pedido-criado`, `PEDIDOS_URL`, `KAFKA_TOPICO_PEDIDOS` e dependência de pedidos no código e no Compose de pagamentos, mantendo o ADR-0004. Qualquer resposta fora do esperado derruba o simulador antes da leitura dos fatos.
