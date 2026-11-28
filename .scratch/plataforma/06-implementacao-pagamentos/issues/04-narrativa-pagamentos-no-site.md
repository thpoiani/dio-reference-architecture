# 04: Narrativa de pagamentos implementados no site

**What to build:** um aluno lê no site o que passou a existir em pagamentos depois das três fatias anteriores. A página liga o ADR-0004 ao comportamento que já pode ser executado e deixa explícito que Postgres preparado para CDC não é CDC executado, nem consumo de `pedido-criado`.

**Blocked by:** 01 (Webhook simulado e persistência em Postgres), 02 (Eventos de pagamento no Kafka), 03 (Preparação do Postgres para CDC)

**Status:** ready-for-agent

- [x] A página está publicada e linkada a partir da abertura do site.
- [x] O título usa notação C4 e descreve pagamentos implementado, não a topologia alvo inteira.
- [x] A página traz resumo de 30 segundos, fundamentos recolhíveis e referências externas, seguindo o padrão de leitura em camadas.
- [x] Liga o comportamento observado ao ADR-0004, aos ADRs 0015 a 0018 e aos termos do glossário, sem inventar nova decisão técnica.
- [x] Apresenta Postgres com replicação lógica preparada e deixa claro que CDC, Debezium e consumo de `pedido-criado` não existem nesta etapa.
- [x] As páginas de catálogo e pedidos deixam de afirmar que pagamentos não tem serviço implementado.
- [x] `npm run build` e `npm test` permanecem verdes, com links de navegação e Markdown quebrados falhando o build.
- [x] O verificador do build cobre a narrativa de pagamentos e as páginas dos ADRs 0001 a 0018.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `f142470`. A página `/pagamentos-implementados` usa `# C4 Container — pagamentos implementado` e diagrama Mermaid com título C4, resumo de 30 segundos, fundamentos recolhíveis, seção de observação no laboratório e referências externas; liga o comportamento ao ADR-0004, aos ADRs 0015–0018 e ao glossário, e deixa explícitos o publicador no-op no caminho básico, a publicação no profile `mensageria`, a ausência de CDC executado, de Debezium e de consumo de `pedido-criado`. A abertura, o catálogo e pedidos passaram a descrever pagamentos como serviço isolado em execução, sem as afirmações antigas de que não havia serviço implementado. `website/scripts/verify-build.mjs` passou a ler a nova página e sua fonte, as páginas dos ADRs 0015–0018 e os links entre os três domínios; acrescentou guardas positivas para o link da abertura, as negações presentes na página e guardas negativas para frases obsoletas e decisões futuras apresentadas como prontas. Revisões Standards e Spec aplicadas antes do commit: guardas de componentes ainda não implementados na página de pagamentos, verificação do link da abertura, guardas negativas nas páginas de catálogo e pedidos e substituição de termo proibido frágil. `npm run build`, `npm test` no raiz com 16 testes pytest e `git diff --check` passaram. Nenhum remote, tag, mudança de visibilidade, Pages, publicação, ADR novo, CDC, consumidor de `pedido-criado` ou integração com pedidos foi criado.
