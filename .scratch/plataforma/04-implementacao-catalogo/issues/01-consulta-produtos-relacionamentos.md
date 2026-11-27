# 01: Consulta de produtos e relacionamentos

**What to build:** um aluno sobe o laboratório com um único comando e obtém, pela borda REST do catálogo, um Produto e seu Produto relacionado vindos de um grafo migrado e semeado. O caminho completo — Compose, migração, seed, domínio e consulta — funciona de ponta a ponta e pode ser verificado de fora.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Um único comando de Compose sobe o Neo4j com a extensão de migração instalada, aplica a migração e o seed como serviços one-shot e inicia o serviço de catálogo.
- [x] A consulta REST devolve um Produto e o Produto relacionado semeado, usando os termos do glossário na resposta.
- [x] A migração e o seed podem ser executados mais de uma vez sem duplicar Produtos, Categorias ou relacionamentos.
- [x] A verificação roda como serviço one-shot do Compose e observa somente a resposta REST; nenhum diretório de scripts é criado.
- [x] Nenhum código, contrato, migração ou infraestrutura de pedidos e pagamentos é criado, e nenhum tópico do Kafka é necessário nesta fatia.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `5778a1b`. O Compose raiz inclui as composições de plataforma e de serviço; a imagem do Neo4j instala o jar `full` da extensão Liquibase Neo4j 5.0.4.1 com checksum verificado, e a imagem do runner reaproveita o mesmo artefato. Migração e seed rodam duas vezes como one-shots (`migracao`, `migracao-repeticao`, `seed`, `seed-repeticao`); a segunda migração reporta `Database is up to date, no changesets to execute`. O verificador `platform/verify/verify.mjs` observa somente `/health`, `/produtos`, `/produtos/:id` e o caso de Produto inexistente, e falha com o código do serviço; não há diretório `scripts/`. Revisão nos eixos Standards e Spec aplicada antes do commit: a extensão passou a estar literalmente na imagem do Neo4j, como pedem o ticket, a spec e o ADR-0002, e a repetição da migração passou a ser exercitada. `docker compose config` válido, stack completa subiu com `docker compose wait verificacao` retornando 0, build do serviço e build/testes do site verdes. Nenhum código de pedidos ou pagamentos, tópico do Kafka, contrato gRPC, Avro, tag, remote ou publicação foi criado.
