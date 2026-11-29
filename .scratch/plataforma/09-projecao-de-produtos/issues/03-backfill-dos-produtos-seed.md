# 03: Backfill dos produtos seed e verificador one-shot

**What to build:** os produtos fixos do laboratório passam a existir na projeção sem virar seed no MySQL de pedidos. Um one-shot fora dos contextos publica os fatos que o seed em Cypher nunca gerou, e o verificador de pedidos prova o comportamento completo pela borda.

**Blocked by:** 02 (Eventos de produto alimentam a projeção).

**Status:** closed

- [x] Um one-shot fora dos três contextos lê a lista de Produtos pela borda REST do catálogo e publica um `produto-criado` por Produto com o mesmo envelope, `source` e `type` do catálogo.
- [x] O one-shot depende de Kafka e catálogo saudáveis, executa nos profiles `mensageria`, `simulacao` e `verificacao`, termina após publicar e não publica porta no host.
- [x] O verificador one-shot de pedidos prova `prod-01` em `Concluído`, `prod-03` em `Cancelado`, referência sem projeção como `MISSING_REFERENCE` em `Cancelado`, recusa de pagamento em `Cancelado` e `503 pagamento-indisponivel` com o estado preservado.
- [x] O cenário de catálogo inalcançado na validação e a instância de pedidos que só servia a ele são removidos, sem deixar configuração sem uso.
- [x] A jornada one-shot continua correlacionando os três fatos no Kafka e termina com o Pedido no estado terminal pela SSE.
- [x] `npm test`, testes Java, verificadores one-shot e `git diff --check` permanecem verdes.

## Comments

- 2026-11-29: implementado no commit `29a1d10`. `platform/mensageria/backfill/publicar.mjs` lê `GET /produtos`, consulta o próprio tópico e publica `produto-criado` somente para Produtos sem fato prévio, com o mesmo envelope, `source` e `type` do catálogo; uma segunda rodada anunciou `0` novos fatos e encontrou `21` Produtos já anunciados. Ele roda nos profiles `mensageria`, `simulacao` e `verificacao`, sem porta ou código de domínio. Os verificadores de pedidos provaram `prod-01` em `Concluído`, `prod-03` em `Cancelado`, referência ausente em `Cancelado`, recusa em `Cancelado`, `503 pagamento-indisponivel` e `503 validacao-indisponivel` com estado preservado. A instância `pedidos-indisponivel` e a configuração associada saíram. A jornada foi executada duas vezes seguidas sem limpar volumes: `prod-jornada-b416803f` / `6ee325dc-dd53-43f7-aaed-3698b32c157f` / `c97b9827-c07c-49b6-9ec8-40e2fe1726fc` e `prod-jornada-e877d06d` / `3b3ec508-c888-46ec-8bb0-a9a5ecef44b3` / `3156f612-928c-490f-8090-f8eb47bae0f5`, ambas `Concluído` com três fatos correlacionados.
