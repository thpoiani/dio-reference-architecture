---
title: ADR-0010 — Contrato REST e ciclo de vida de pedidos
slug: /0010
status: accepted
hide_table_of_contents: true
---

O [ADR-0003](./0003-decisoes-tecnicas-de-pedidos.md) exigiu criação e consulta de pedido por REST e registrou os estados Criado, Validado, Concluído e Cancelado. Decidimos as rotas, a representação JSON e as transições que o laboratório exercita, mantendo nomes de código em inglês e os estados do glossário na borda.

## Decisões

- **`POST /pedidos`** recebe `{"produtoId": "..."}` e responde `201` com `{"id", "produtoId", "estado": "Criado"}` e header `Location`. O identificador do pedido é gerado pelo serviço; um `produtoId` vazio responde `400`.
- **`GET /pedidos/{id}`** responde `200` com a mesma representação e `404` com `{"erro": "pedido-nao-encontrado"}` quando o pedido não existe.
- **`POST /pedidos/{id}/validacao`** dispara a validação síncrona no catálogo. Responde `200` com o estado atual quando a validação termina; responde `503` com `{"erro": "validacao-indisponivel", "estado": "Criado"}` quando a dependência falha. O estado na resposta de erro deixa explícito que nada mudou.
- **Estados na borda.** Os valores JSON são `Criado`, `Validado`, `Concluído` e `Cancelado`, exatamente os termos do glossário. No código, a enumeração usa identificadores em inglês (`CREATED`, `VALIDATED`, `COMPLETED`, `CANCELLED`) e um conversor explícito na camada HTTP.
- **Transições exercitadas.** `Criado → Validado` quando a referência é aceita e `Criado → Cancelado` quando é recusada. `Concluído` é reconhecido pelo modelo, mas nenhuma rota o dispara nesta etapa: o produto não exigiu essa operação e nenhuma regra de pagamento é inventada para encerrar o ciclo.
- **`GET /health`** é uma borda de infraestrutura para o healthcheck do Compose. Não é uma operação do domínio e não entra na narrativa como contrato de pedidos.

## Alternativas consideradas

- **Devolver códigos numéricos de estado:** rejeitado porque a especificação de produto pede estados nomeados e o glossário já fixou os nomes.
- **Expor o estado da validação como booleano do catálogo:** rejeitado porque vazaria a linguagem do outro Contexto delimitado para a borda de pedidos.
- **Criar uma rota para `Concluído`:** rejeitado nesta etapa por não haver exigência de produto nem critério verificável; viraria decisão especulativa.

## Consequências

O verificador one-shot passa a provar criação, consulta e transições apenas pelas rotas acima. A resposta de `503` é parte do contrato da validação e distingue falha técnica de recusa de negócio sem revelar códigos gRPC.
