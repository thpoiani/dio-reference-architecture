# 03: Três fatos correlacionados no Kafka

**What to build:** o simulador lê `dio.catalogo.produto.v1`, `dio.pedidos.v1` e `dio.pagamentos.v1` e prova que os três fatos da jornada pertencem à mesma execução. O aluno vê `produto-criado`, `pedido-criado` e `pagamento-aprovado` ligados pelos identificadores que o simulador coletou nas bordas REST, todos em CloudEvents 1.0 structured em JSON.

**Blocked by:** 02 (Resultado do provedor na jornada)

**Status:** ready-for-agent

- [ ] O simulador consome os três tópicos com grupos distintos e lê desde o início, sem depender de offset anterior.
- [ ] Cada envelope tem `specversion`, `type`, `source`, `id`, `time`, `datacontenttype` e `data`, com `datacontenttype` igual a `application/json`.
- [ ] `produto-criado` traz o `produtoId` e o `nome` do Produto criado na jornada.
- [ ] `pedido-criado` traz o mesmo `produtoId` e o `pedidoId` devolvido por pedidos.
- [ ] `pagamento-aprovado` traz o mesmo `pedidoId` e o `pagamentoId` devolvido pelo webhook.
- [ ] O simulador espera os fatos por tempo limitado e falha se qualquer um deles não aparecer ou se a correlação não fechar.
- [ ] A execução é repetível: uma segunda jornada produz novos fatos com novos identificadores, sem apagar volumes.
- [ ] Testes unitários com `node:test` cobrem a seleção do fato por identificador e a validação do envelope, com fatos em memória, antes da implementação.
