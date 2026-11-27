# 01: Consulta de produtos e relacionamentos

**What to build:** um aluno sobe o laboratório com um único comando e obtém, pela borda REST do catálogo, um Produto e seu Produto relacionado vindos de um grafo migrado e semeado. O caminho completo — Compose, migração, seed, domínio e consulta — funciona de ponta a ponta e pode ser verificado de fora.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Um único comando de Compose sobe o Neo4j com a extensão de migração instalada, aplica a migração e o seed como serviços one-shot e inicia o serviço de catálogo.
- [ ] A consulta REST devolve um Produto e o Produto relacionado semeado, usando os termos do glossário na resposta.
- [ ] A migração e o seed podem ser executados mais de uma vez sem duplicar Produtos, Categorias ou relacionamentos.
- [ ] A verificação roda como serviço one-shot do Compose e observa somente a resposta REST; nenhum diretório de scripts é criado.
- [ ] Nenhum código, contrato, migração ou infraestrutura de pedidos e pagamentos é criado, e nenhum tópico do Kafka é necessário nesta fatia.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.
