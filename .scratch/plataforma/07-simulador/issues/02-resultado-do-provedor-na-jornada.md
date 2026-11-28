# 02: Resultado do provedor na jornada

**What to build:** o simulador estende a jornada até pagamentos. Ele envia o Resultado do provedor ao webhook simulado usando o `pedidoId` devolvido por pedidos e consulta o Pagamento reconhecido. O mesmo identificador liga as duas fatias sem que pagamentos passe a conhecer pedidos ou a consumir `pedido-criado`.

**Blocked by:** 01 (Jornada até o Pedido validado)

**Status:** ready-for-agent

- [ ] O simulador envia `POST /webhooks/pagamentos` com `eventoId` único, o `pedidoId` da jornada e resultado `aprovado`, recebendo `201` com `id`.
- [ ] O simulador consulta `GET /pagamentos/{id}` e confere que o resultado e o `pedidoId` correspondem ao que foi enviado.
- [ ] A instância usada é a que publica no Kafka, habilitada pelo profile `mensageria`.
- [ ] Nenhum consumidor de `pedido-criado` é adicionado e nenhum contrato de pagamentos é alterado.
- [ ] O simulador falha se o webhook ou a consulta não responderem como esperado.
- [ ] Testes unitários com `node:test` cobrem a montagem do corpo do webhook e a conferência da consulta, com respostas em memória, antes da implementação.
