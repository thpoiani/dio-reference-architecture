# 04: Narrativa do catálogo implementado no site

**What to build:** um aluno lê no site o que passou a existir no catálogo depois das três fatias anteriores. A página liga a decisão registrada no ADR-0002 ao comportamento que já pode ser executado, sem apresentar como pronto o que ainda virá.

**Blocked by:** 01 (Consulta de produtos e relacionamentos), 02 (Validação gRPC unary para pedidos), 03 (Eventos de produto no Kafka)

**Status:** ready-for-agent

- [ ] A página está publicada e linkada a partir da abertura do site.
- [ ] O título usa notação C4 e descreve o catálogo implementado, não a topologia alvo inteira.
- [ ] A página traz resumo de 30 segundos, fundamentos recolhíveis e referências externas, seguindo o padrão de leitura em camadas.
- [ ] Liga o comportamento observado ao ADR-0002 e aos termos do glossário, sem inventar nova decisão técnica.
- [ ] Não apresenta pedidos, pagamentos ou serviços ainda não implementados como se existissem nesta etapa.
- [ ] `npm run build` e `npm test` permanecem verdes, com links de navegação e Markdown quebrados falhando o build.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.
