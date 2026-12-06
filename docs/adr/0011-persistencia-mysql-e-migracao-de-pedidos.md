---
title: ADR-0011 — Persistência MySQL e migração de pedidos
slug: /0011
status: accepted
hide_table_of_contents: true
---

O [ADR-0003](./0003-decisoes-tecnicas-de-pedidos.md) escolheu MySQL para pedidos porque o ciclo de vida pede consultas confiáveis sobre o próprio estado. Decidimos como o esquema chega ao laboratório e como o domínio acessa o banco, sem criar seed de dados iniciais.

## Decisões

- **Liquibase 5.0.4 é o mecanismo único de migração.** O changelog fica em `services/pedidos/liquibase/changelog.yaml` e cria a tabela `pedido` com `id`, `referencia`, `estado` e `criado_em`. O driver MySQL Connector/J é adicionado à imagem do Liquibase com versão fixa e checksum.
- **Migração one-shot.** `migracao` aplica o changelog e `migracao-repeticao` o aplica de novo antes do serviço subir. A repetição comprova que a subida do laboratório não duplica estrutura. O comando é `update`, não `updateSQL` nem DDL executado pela aplicação.
- **Aplicação não migra o banco.** O Spring Boot usa `spring.sql.init.mode=never`; nenhum `schema.sql`, `data.sql` ou Hibernate DDL automático é criado. A aplicação só lê e escreve pela porta `PedidoRepository`.
- **Acesso com `JdbcTemplate`.** O adaptador em `infra/persistence` implementa a porta do domínio com SQL explícito para inserir e buscar por id. Spring Data JPA e entidades anotadas são evitadas porque o agregado precisa permanecer livre de anotações de framework, conforme o ADR-0009.
- **Credenciais de laboratório.** MySQL 8.4 expõe `pedidos`/`pedidos-lab` apenas dentro da rede do Compose. Nenhum segredo real, `.env` ou usuário de produção é criado.
- **Sem seed.** Pedidos não precisa de estado inicial: o próprio verificador cria um pedido com id único por execução. Isso evita dados canônicos que precisariam ser reconciliados entre fatias.

## Alternativas consideradas

- **Flyway:** rejeitado para manter um único mecanismo de migração no laboratório, o mesmo já usado pelo catálogo.
- **Hibernate ddl-auto:** rejeitado porque tornaria o schema dependente do estado do código e criaria uma segunda fonte de verdade.
- **Seed fixo:** rejeitado porque criaria um pedido com estado imprevisível entre execuções e exigiria limpeza do volume para repetir a verificação.

## Consequências

O serviço depende da conclusão de `migracao-repeticao` antes de aceitar requisições. A verificação continua observando apenas REST, gRPC e Kafka; a tabela não é consultada diretamente pelo verificador.
