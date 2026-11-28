# 04: Narrativa de pagamentos implementados no site

**What to build:** um aluno lê no site o que passou a existir em pagamentos depois das três fatias anteriores. A página liga o ADR-0004 ao comportamento que já pode ser executado e deixa explícito que Postgres preparado para CDC não é CDC executado, nem consumo de `pedido-criado`.

**Blocked by:** 01 (Webhook simulado e persistência em Postgres), 02 (Eventos de pagamento no Kafka), 03 (Preparação do Postgres para CDC)

**Status:** ready-for-agent

- [ ] A página está publicada e linkada a partir da abertura do site.
- [ ] O título usa notação C4 e descreve pagamentos implementado, não a topologia alvo inteira.
- [ ] A página traz resumo de 30 segundos, fundamentos recolhíveis e referências externas, seguindo o padrão de leitura em camadas.
- [ ] Liga o comportamento observado ao ADR-0004, aos ADRs 0015 a 0018 e aos termos do glossário, sem inventar nova decisão técnica.
- [ ] Apresenta Postgres com replicação lógica preparada e deixa claro que CDC, Debezium e consumo de `pedido-criado` não existem nesta etapa.
- [ ] As páginas de catálogo e pedidos deixam de afirmar que pagamentos não tem serviço implementado.
- [ ] `npm run build` e `npm test` permanecem verdes, com links de navegação e Markdown quebrados falhando o build.
- [ ] O verificador do build cobre a narrativa de pagamentos e as páginas dos ADRs 0001 a 0018.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments
