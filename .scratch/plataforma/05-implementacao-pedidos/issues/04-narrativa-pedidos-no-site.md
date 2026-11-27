# 04: Narrativa de pedidos implementados no site

**What to build:** um aluno lê no site o que passou a existir em pedidos depois das três fatias anteriores. A página liga o ADR-0003 ao comportamento que já pode ser executado e deixa explícito que Java 21 é o estado atual de um componente que pode ser modernizado no futuro, sem apresentar como pronto o que ainda virá.

**Blocked by:** 01 (Criação e consulta de pedidos), 02 (Validação síncrona no catálogo), 03 (Evento pedido criado no Kafka)

**Status:** ready-for-agent

- [ ] A página está publicada e linkada a partir da abertura do site.
- [ ] O título usa notação C4 e descreve pedidos implementado, não a topologia alvo inteira.
- [ ] A página traz resumo de 30 segundos, fundamentos recolhíveis e referências externas, seguindo o padrão de leitura em camadas.
- [ ] Liga o comportamento observado ao ADR-0003, aos ADRs 0009 a 0014 e aos termos do glossário, sem inventar nova decisão técnica.
- [ ] Apresenta Java 21 como escolha deliberada e aponta a discussão futura de modernização registrada no ADR-0009, sem executá-la.
- [ ] Não apresenta pagamentos, auth, Kubernetes, observabilidade ou agente de IA como se existissem nesta etapa.
- [ ] `npm run build` e `npm test` permanecem verdes, com links de navegação e Markdown quebrados falhando o build.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.
