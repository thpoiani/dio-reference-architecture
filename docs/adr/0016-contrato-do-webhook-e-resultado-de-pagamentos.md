---
title: ADR-0016 — Contrato do webhook e resultado de pagamentos
slug: /0016
status: accepted
hide_table_of_contents: true
---

A [especificação de produto de pagamentos](/fundamentos/especificacoes/pagamentos) exige receber o resultado do provedor por webhook e publicar aprovação ou falha, sem consulta síncrona obrigatória. O [ADR-0004](./0004-decisoes-tecnicas-de-pagamentos.md) fixou Python com FastAPI e webhook simulado. Decidimos o formato do webhook, a resposta da borda, a regra de repetição e os fatos publicados.

## Decisões

- **`POST /webhooks/pagamentos`.** O corpo JSON contém `eventoId`, `pedidoId` e `resultado`, com `resultado` limitado a `aprovado` ou `falhado`. O provedor é simulado: não há credencial, assinatura ou chamada a sistema externo neste degrau.
- **Resposta da borda.** A primeira chamada com um `eventoId` devolve `201`, `Location: /pagamentos/{id}` e o corpo com `id`, `pedidoId` e `resultado`. A repetição do mesmo `eventoId` devolve `200` com o resultado já reconhecido, sem persistir ou publicar de novo. Payload inválido devolve `400`.
- **Consulta de apoio ao laboratório.** `GET /pagamentos/{id}` devolve o resultado reconhecido, e `GET /health` serve ao healthcheck. A consulta não é uma exigência do produto nem um contrato para outros contextos; existe para observar a fatia sem inspecionar o banco.
- **Fatos publicados.** Os eventos são `pagamento-aprovado` e `pagamento-falhado`, com `type` derivado do fato. O `data` contém `fato`, `pagamentoId`, `pedidoId` e `resultado`. Nenhum código de provedor, valor financeiro ou regra de pedido entra no evento.
- **Falha de publicação.** Se o broker estiver inalcançável, a borda devolve `503` com `{"erro":"publicacao-indisponivel","resultado":...}`. O registro criado nessa tentativa é removido antes da resposta, para que a repetição do mesmo `eventoId` tente publicar novamente. Não há promessa de entrega exatamente uma vez nem outbox nesta etapa.
- **Texto na borda.** `aprovado` e `falhado` são os termos usados na resposta e no evento; no código a enumeração usa `APROVADO` e `FALHADO`, com conversão explícita na camada HTTP e no mapeador de eventos.

## Alternativas consideradas

- **Aceitar qualquer resultado e decidir depois:** não adotado porque o domínio precisa reconhecer apenas os dois fatos exigidos pelo produto.
- **Publicar antes de persistir:** não adotado porque deixaria um evento sem registro reconhecido quando o banco falhasse.
- **Manter o registro após falha do broker:** não adotado porque a repetição idempotente devolveria `200` sem publicar, escondendo a falha.

## Consequências

A remoção compensatória é uma simplificação didática: ela preserva a repetibilidade da verificação sem introduzir outbox ou transação distribuída. O [ADR-0017](./0017-postgres-migracao-e-preparacao-para-cdc.md) prepara o terreno para o CDC que poderá substituir essa compensação no próximo degrau.
