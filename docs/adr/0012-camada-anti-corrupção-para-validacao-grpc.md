---
title: ADR-0012 — Camada anti-corrupção para validação gRPC
slug: /0012
status: accepted
hide_table_of_contents: true
---

O [ADR-0003](./0003-decisoes-tecnicas-de-pedidos.md) decidiu que pedidos valida a intenção por gRPC unário no catálogo, com prazo de 2 segundos e os códigos `OK`, `NOT_FOUND`, `FAILED_PRECONDITION` e `UNAVAILABLE`. Decidimos onde a tradução vive e como o outro Contexto delimitado deixa de contaminar o modelo de pedidos.

## Decisões

- **Contrato copiado, biblioteca compartilhada não.** `services/catalogo/proto/validacao.proto` é copiado sem alteração para `services/pedidos/proto/validacao.proto`. As classes Java são geradas no build do serviço de pedidos. Nenhum pacote, tipo de domínio ou biblioteca do catálogo é importado.
- **Porta do domínio.** `ReferenciaValidator` recebe apenas uma referência em texto e devolve `ACCEPTED`, `REJECTED`, `MISSING_REFERENCE` ou `DEPENDENCY_UNAVAILABLE`. O agregado `Pedido` não conhece `produtoId` do proto, `disponivel`, `StatusRuntimeException` nem `status` do gRPC.
- **Adaptador isolado.** `GrpcReferenciaValidator`, em `infra/grpc`, converte a referência do pedido para `produtoId` na requisição, aplica `withDeadlineAfter(2, SECONDS)` e traduz a resposta. `OK` com `disponivel=true` vira `ACCEPTED`; `OK` com `disponivel=false`, `FAILED_PRECONDITION` e `NOT_FOUND` viram recusa ou referência ausente; `UNAVAILABLE` e `DEADLINE_EXCEEDED` viram `DEPENDENCY_UNAVAILABLE`.
- **Tradução no caso de uso.** `ValidarPedido` aplica o resultado da porta ao agregado: aceitação leva a `Validado`, recusa leva a `Cancelado`, e indisponibilidade da dependência não altera o estado. A borda HTTP transforma `DEPENDENCY_UNAVAILABLE` em `503`, sem expor o código gRPC.
- **Cenário de dependência falha por Compose.** Uma instância `catalogo-indisponivel`, atrás do profile `verificacao`, aponta para um Neo4j inalcançável. Assim o erro é real, sem hook de teste no código de pedidos.

## Alternativas consideradas

- **Reutilizar o pacote TypeScript do catálogo:** rejeitado porque criaria acoplamento entre linguagens, builds e repositórios de contextos diferentes.
- **Deixar `StatusRuntimeException` subir até o controller:** rejeitado porque vazaria o contrato do catálogo para a borda de pedidos e tornaria a resposta dependente de detalhe de transporte.
- **Tentar novamente após `UNAVAILABLE`:** rejeitado nesta etapa porque o prazo de 2 segundos e a resposta explícita já tornam a falha observável; retry exigiria política de idempotência não decidida.

## Consequências

O verificador one-shot prova os quatro resultados com `prod-01`, `prod-inexistente`, `prod-03` e a instância indisponível. A camada anti-corrupção fica testável com fake da porta, enquanto o adaptador gRPC continua verificado apenas pelo limite externo.
