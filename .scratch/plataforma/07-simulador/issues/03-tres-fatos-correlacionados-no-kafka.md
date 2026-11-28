# 03: Três fatos correlacionados no Kafka

**What to build:** o simulador lê `dio.catalogo.produto.v1`, `dio.pedidos.v1` e `dio.pagamentos.v1` e prova que os três fatos da jornada pertencem à mesma execução. O aluno vê `produto-criado`, `pedido-criado` e `pagamento-aprovado` ligados pelos identificadores que o simulador coletou nas bordas REST, todos em CloudEvents 1.0 structured em JSON.

**Blocked by:** 02 (Resultado do provedor na jornada)

**Status:** ready-for-agent

- [x] O simulador consome os três tópicos com grupos distintos e lê desde o início, sem depender de offset anterior.
- [x] Cada envelope tem `specversion`, `type`, `source`, `id`, `time`, `datacontenttype` e `data`, com `datacontenttype` igual a `application/json`.
- [x] `produto-criado` traz o `produtoId` e o `nome` do Produto criado na jornada.
- [x] `pedido-criado` traz o mesmo `produtoId` e o `pedidoId` devolvido por pedidos.
- [x] `pagamento-aprovado` traz o mesmo `pedidoId` e o `pagamentoId` devolvido pelo webhook.
- [x] O simulador espera os fatos por tempo limitado e falha se qualquer um deles não aparecer ou se a correlação não fechar.
- [x] A execução é repetível: uma segunda jornada produz novos fatos com novos identificadores, sem apagar volumes.
- [x] Testes unitários com `node:test` cobrem a seleção do fato por identificador e a validação do envelope, com fatos em memória, antes da implementação.

## Comments

- 2026-11-28: implementado no commit `ce30d05`. `coletar` abre um consumidor por tópico com grupo único e `fromBeginning: true`; `conferirEnvelope` exige exatamente os sete campos CloudEvents 1.0 structured, `datacontenttype: application/json`, `id` UUID e `time` válido. `conferirFatosDaJornada` liga `produto-criado` (tipo `io.dio.catalogo.produto.v1.criado`) ao `produtoId` e ao nome, `pedido-criado` ao mesmo `produtoId` e ao `pedidoId`, e `pagamento-aprovado` ao mesmo `pedidoId` e ao `pagamentoId`; a espera é limitada a 45 segundos e falta de fato ou correlação derruba o one-shot. Teste de regressão rejeita o tipo antigo do fato do catálogo. Repetibilidade verificada de fato: `podman compose --profile simulacao up -d` concluiu a jornada e duas execuções consecutivas seguintes geraram `prod-jornada-18d6557c` / `prod-jornada-589337d5` e Pedidos e Pagamentos distintos, sem limpar volumes. A primeira subida automática, durante a recuperação do healthcheck do Neo4j sob carga da máquina, encontrou um `503` transitório na validação; com a pilha estável, o comando documentado passou e não foi acrescentado retry que pudesse esconder falha real.
