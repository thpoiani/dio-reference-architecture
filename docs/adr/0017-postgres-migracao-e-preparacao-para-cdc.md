---
title: ADR-0017 — Postgres, migração e preparação para CDC em pagamentos
slug: /0017
status: accepted
hide_table_of_contents: true
---

O [ADR-0004](./0004-decisoes-tecnicas-de-pagamentos.md) deu a pagamentos um repositório próprio e manteve regras financeiras complexas fora de escopo, mas não escolheu persistência. Escolhemos PostgreSQL 17 com migração Liquibase one-shot e configuração de replicação lógica preparada, sem conector CDC neste degrau.

## Decisões

- **PostgreSQL 17.** O banco é isolado, com usuário `pagamentos`, sem publicação de porta no host e com volume próprio. O motivo didático é acrescentar um terceiro modelo de persistência — relacional em PostgreSQL — ao grafo do catálogo e ao MySQL de pedidos.
- **Liquibase `5.0.4` é o mecanismo único de migração.** O mesmo changelog é aplicado duas vezes por serviços one-shot antes da subida da aplicação. Não há seed: o verificador cria os registros pela borda HTTP. A aplicação não gera DDL.
- **Replicação lógica preparada.** A instância usa `wal_level=logical`, com `max_wal_senders` e `max_replication_slots` positivos, e a tabela `pagamento` usa `REPLICA IDENTITY FULL`. Isso deixa o WAL e a identidade de replica prontos para um conector CDC futuro.
- **CDC fica fora deste degrau.** Nenhum Debezium, Kafka Connect, slot de replicação ou tópico de mudanças é criado. Pagamentos publica seus eventos pela aplicação, conforme o ADR-0016. A verificação da preparação lê configuração e catálogo do Postgres, não um fluxo de mudanças.
- **Acesso ao banco.** O adaptador usa `psycopg` com SQL explícito,sem ORM. O domínio não conhece tabelas, colunas ou tipos do driver.

## Alternativas consideradas

- **MySQL, como em pedidos:** não adotado porque o laboratório ganha mais valor com um banco diferente e com a preparação de um cenário de CDC em Postgres.
- **Persistência somente em memória:** não adotado porque o resultado reconhecido precisa sobreviver ao reinício do serviço para a verificação pela borda.
- **Habilitar CDC agora:** não adotado porque mudaria o escopo deste degrau e exigiria decisão própria sobre conector, formato de mudança e reconciliação com os eventos do ADR-0016.

## Consequências

A tabela passa a ter identidade de replica completa, o que aumenta o volume de WAL. Isso é aceitável no laboratório e evita surpresas quando o conector CDC for introduzido. Nenhum consumidor de `pedido-criado` é criado: pagamentos continua isolado, conforme o ADR-0004.
