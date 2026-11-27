# 04: Narrativa do catálogo implementado no site

**What to build:** um aluno lê no site o que passou a existir no catálogo depois das três fatias anteriores. A página liga a decisão registrada no ADR-0002 ao comportamento que já pode ser executado, sem apresentar como pronto o que ainda virá.

**Blocked by:** 01 (Consulta de produtos e relacionamentos), 02 (Validação gRPC unary para pedidos), 03 (Eventos de produto no Kafka)

**Status:** ready-for-agent

- [x] A página está publicada e linkada a partir da abertura do site.
- [x] O título usa notação C4 e descreve o catálogo implementado, não a topologia alvo inteira.
- [x] A página traz resumo de 30 segundos, fundamentos recolhíveis e referências externas, seguindo o padrão de leitura em camadas.
- [x] Liga o comportamento observado ao ADR-0002 e aos termos do glossário, sem inventar nova decisão técnica.
- [x] Não apresenta pedidos, pagamentos ou serviços ainda não implementados como se existissem nesta etapa.
- [x] `npm run build` e `npm test` permanecem verdes, com links de navegação e Markdown quebrados falhando o build.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `c5f3dd5`. A página em `/catalogo-implementado` tem título `C4 Container — catálogo implementado`, diagrama Mermaid apenas com os componentes que já rodam, resumo de 30 segundos, quatro fundamentos recolhíveis, seção "O que ainda não existe", referências externas e links para a especificação de produto, ADR-0001, ADR-0002, ADRs 0005 a 0008 e glossário. A abertura passou a linkar a página e a distinguir o catálogo já executável da topologia alvo. A página liga cada código gRPC ao resultado observado (`OK`, `NOT_FOUND`, `FAILED_PRECONDITION`, `UNAVAILABLE`) e descreve o caminho básico com as one-shots de migração e seed. Revisão nos eixos Standards e Spec aplicada antes do commit: a abertura não diz mais que nada da topologia alvo está implementado, a afirmação sobre OpenTelemetry e encontros foi ancorada na topologia alvo e na abertura, e `Ray` foi removido da lista de guardas por não ser decisão documentada. O verificador do site passou a ler a fonte MDX apenas para conferir o diagrama Mermaid e o título C4, porque o render é client-side; essa exceção e a guarda contra decisões futuras estão registradas no spec como estrutura do documento, não como teste interno do serviço. `npm run build` e `npm test` do site e `npm test` na raiz passaram. Nenhum remote, tag, mudança de visibilidade, Pages, publicação, serviço de pedidos ou serviço de pagamentos foi criado. A autorização explícita do ticket 04 foi registrada no spec antes da implementação.
