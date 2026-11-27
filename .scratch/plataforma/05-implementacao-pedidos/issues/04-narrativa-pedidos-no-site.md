# 04: Narrativa de pedidos implementados no site

**What to build:** um aluno lê no site o que passou a existir em pedidos depois das três fatias anteriores. A página liga o ADR-0003 ao comportamento que já pode ser executado e deixa explícito que Java 21 é o estado atual de um componente que pode ser modernizado no futuro, sem apresentar como pronto o que ainda virá.

**Blocked by:** 01 (Criação e consulta de pedidos), 02 (Validação síncrona no catálogo), 03 (Evento pedido criado no Kafka)

**Status:** closed

- [x] A página está publicada e linkada a partir da abertura do site.
- [x] O título usa notação C4 e descreve pedidos implementado, não a topologia alvo inteira.
- [x] A página traz resumo de 30 segundos, fundamentos recolhíveis e referências externas, seguindo o padrão de leitura em camadas.
- [x] Liga o comportamento observado ao ADR-0003, aos ADRs 0009 a 0014 e aos termos do glossário, sem inventar nova decisão técnica.
- [x] Apresenta Java 21 como escolha deliberada e aponta a discussão futura de modernização registrada no ADR-0009, sem executá-la.
- [x] Não apresenta pagamentos, auth, Kubernetes, observabilidade ou agente de IA como se existissem nesta etapa.
- [x] `npm run build` e `npm test` permanecem verdes, com links de navegação e Markdown quebrados falhando o build.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `39cc819`. A página `/pedidos-implementados` descreve as três fatias executadas com o diagrama `C4 Container — pedidos implementado`, resumo de 30 segundos, fundamentos recolhíveis e links externos, ligando o comportamento ao ADR-0003, aos ADRs 0009–0014 e ao glossário. A abertura passou a apontar catálogo e pedidos como laboratórios observáveis; a página do catálogo deixou de afirmar que nenhum pedido consumia seu contrato gRPC. Java 21 aparece como escolha deliberada, com modernização futura sem execução; pagamentos, borda de rede, autenticação, Kubernetes, observabilidade e agente de IA seguem fora do que existe. O verificador do build cobre a nova página, os ADRs 0001–0014, os links entre páginas e as afirmações negativas, e o recipe passou a usar a porta 8083 para reproduzir a publicação de eventos. Revisões Standards e Spec aplicadas antes do commit: corrigida a contradição entre as páginas de catálogo e pedidos, o PT-BR da abertura, a porta do recipe, e reforçadas as asserções sobre rotas, modernização, migração única e termos futuros. `npm run build` e `npm test` na raiz passaram. Nenhum remote, tag, mudança de visibilidade, Pages, publicação, serviço de pagamentos ou modernização foi criado.
