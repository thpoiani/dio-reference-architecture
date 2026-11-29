# 01: Projeção local substitui a validação gRPC

**What to build:** pedidos passa a decidir a validação do Produto a partir de uma cópia local somente leitura. O cliente gRPC de validação desaparece, a porta do domínio permanece e a borda continua devolvendo os mesmos estados e erros. O Pedido pode ser validado sem que o catálogo esteja sendo chamado.

**Blocked by:** ADR-0020 (aceito). Pode começar imediatamente.

**Status:** ready-for-agent

- [ ] A porta `ReferenciaValidator` continua no domínio com o mesmo vocabulário, agora implementada pela leitura de `ProdutoProjetado` por uma porta de repositório própria.
- [ ] Produto presente e disponível vira `ACCEPTED`; presente e indisponível vira `REJECTED`; ausente vira `MISSING_REFERENCE`; falha de leitura vira `DEPENDENCY_UNAVAILABLE`, sem mudar o estado do Pedido.
- [ ] A migração cria a tabela de projeção no MySQL de pedidos, com unicidade por `produtoId` e colunas para nome, disponibilidade, categoria e instante do evento. Nenhum seed é gravado pelo aplicativo.
- [ ] O adaptador gRPC de validação, o contrato copiado em pedidos e a configuração do canal do catálogo são removidos; o servidor gRPC do catálogo permanece disponível para a verificação da plataforma.
- [ ] Testes JUnit com fakes da porta, escritos antes da implementação, cobrem as quatro respostas e a inalteração do estado na indisponibilidade.
- [ ] Um guarda estático entra em `npm test` e na CI de pedidos: proíbe cliente gRPC de validação, contrato copiado e alvo do catálogo, e exige consumidor de projeção e migração da tabela.
- [ ] `npm test`, testes Java e `git diff --check` permanecem verdes.
