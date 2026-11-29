# 03: Backfill dos produtos seed e verificador one-shot

**What to build:** os produtos fixos do laboratório passam a existir na projeção sem virar seed no MySQL de pedidos. Um one-shot fora dos contextos publica os fatos que o seed em Cypher nunca gerou, e o verificador de pedidos prova o comportamento completo pela borda.

**Blocked by:** 02 (Eventos de produto alimentam a projeção).

**Status:** ready-for-agent

- [ ] Um one-shot fora dos três contextos lê a lista de Produtos pela borda REST do catálogo e publica um `produto-criado` por Produto com o mesmo envelope, `source` e `type` do catálogo.
- [ ] O one-shot depende de Kafka e catálogo saudáveis, executa nos profiles `mensageria`, `simulacao` e `verificacao`, termina após publicar e não publica porta no host.
- [ ] O verificador one-shot de pedidos prova `prod-01` em `Concluído`, `prod-03` em `Cancelado`, referência sem projeção como `MISSING_REFERENCE` em `Cancelado`, recusa de pagamento em `Cancelado` e `503 pagamento-indisponivel` com o estado preservado.
- [ ] O cenário de catálogo inalcançado na validação e a instância de pedidos que só servia a ele são removidos, sem deixar configuração sem uso.
- [ ] A jornada one-shot continua correlacionando os três fatos no Kafka e termina com o Pedido no estado terminal pela SSE.
- [ ] `npm test`, testes Java, verificadores one-shot e `git diff --check` permanecem verdes.
