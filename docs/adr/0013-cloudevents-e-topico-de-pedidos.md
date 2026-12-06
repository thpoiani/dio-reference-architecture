---
title: ADR-0013 — CloudEvents e tópico de pedidos
slug: /0013
status: accepted
hide_table_of_contents: true
---

O [ADR-0003](./0003-decisoes-tecnicas-de-pedidos.md) exigiu que o registro da intenção seja anunciado no Kafka em JSON. Decidimos o envelope, o tópico e o momento da publicação, seguindo o padrão já registrado no [ADR-0006](./0006-cloudevents-e-nomenclatura-de-topicos.md) para o catálogo.

## Decisões

- **CloudEvents 1.0 structured em JSON.** A mensagem é um objeto JSON com `specversion`, `type`, `source`, `id`, `time`, `datacontenttype` e `data`. `datacontenttype` é `application/json`.
- **Tópico e nomenclatura.** O tópico é `dio.pedidos.v1`; o `source` é `/pedidos`; o `type` segue `io.dio.pedidos.v1.<fato>`. O fato implementado é `pedido-criado`, também repetido em `data.fato` para leitura didática.
- **Dados do evento.** `data` traz `pedidoId`, `produtoId`, `estado` e nada mais. `produtoId` aparece aqui como referência externa ao catálogo, não como campo do agregado; dentro do domínio ele é `referencia`, conforme o ADR-0012.
- **Porta de publicação.** O caso de uso `CriarPedido` recebe `PublicadorEventos` e publica depois de persistir, antes de devolver a resposta. Se a publicação falhar, a borda responde `503` e o verificador não encontra o evento; não há promessa de entrega exatamente uma vez.
- **Sem outbox e sem schema registry.** Transação de banco mais publicação atômica, Avro e Apicurio ficam fora desta etapa. O evento é legível com `JSON.parse`, como no verificador do catálogo.
- **Id único por execução.** O verificador usa um `produtoId` aleatório para filtrar o evento próprio; o `id` do CloudEvent é um UUID gerado no adaptador Kafka.

## Alternativas consideradas

- **Publicar o estado interno do agregado:** rejeitado porque vazaria nomes de código e detalhes de transição para consumidores ainda não implementados.
- **Enviar somente `pedidoId`:** rejeitado porque obrigaria cada consumidor a consultar pedidos, contrariando a exigência de produto.
- **Avro com schema registry:** rejeitado nesta etapa porque o formato base acordado é JSON e a inspeção didática sem ferramentas extras faz parte do objetivo da Live.

## Consequências

O evento passa a ser a fronteira assíncrona entre pedidos e o futuro contexto de pagamentos. Uma falha do Kafka afeta a criação observável, mas não altera o estado do pedido; essa escolha é explícita para não parecer garantia transacional.
