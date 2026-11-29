# 02: Eventos de produto alimentam a projeção

**What to build:** um consumidor em pedidos transforma os fatos do catálogo na cópia local que a validação lê. Criar um Produto no catálogo e alterar sua disponibilidade passam a mudar o resultado da validação do Pedido, observados pela borda, sem nenhuma chamada de pedidos ao catálogo.

**Blocked by:** 01 (Projeção local substitui a validação gRPC).

**Status:** closed

- [x] Um consumidor sob profile Spring próprio assina `dio.catalogo.produto.v1` e interpreta envelopes CloudEvents 1.0 structured pelo campo `data.fato`, não pelo sufixo do tipo.
- [x] `produto-criado` grava o snapshot; `produto-atualizado` mescla apenas os campos presentes; `relacionamento-alterado` e fatos desconhecidos são ignorados sem afetar a validação.
- [x] A aplicação é idempotente: um evento repetido ou mais antigo que o último instante gravado para o mesmo `produtoId` não reverte a projeção.
- [x] O consumidor roda em instância dedicada, sem porta publicada, conectada ao mesmo MySQL das outras instâncias de pedidos; o caminho básico continua sem broker.
- [x] Um mapper puro da tradução do envelope para a atualização da projeção é testado com JUnit antes da implementação, sem iniciar Spring, Kafka ou MySQL.
- [x] Um verificador one-shot prova que criar e depois alterar um Produto no catálogo chega à projeção e muda a validação do Pedido, sem hook de teste no código dos serviços.
- [x] `npm test`, testes Java e `git diff --check` permanecem verdes.

## Comments

- 2026-11-29: implementado no commit `29a1d10`. `ConsumidorEventosProduto` roda sob o profile Spring `projecao` na instância dedicada `pedidos-projecao`, sem porta publicada, e traduz envelopes CloudEvents 1.0 pelo campo `data.fato`. `AplicadorProjecaoProduto` grava o snapshot de `produto-criado`, mescla apenas campos presentes em `produto-atualizado` e ignora fatos desconhecidos; um evento repetido ou mais antigo não reverte a projeção. O mapper puro tem testes JUnit separados de Spring, Kafka e MySQL. O one-shot `verificacao-projecao-pedidos` provou pela REST que `produto-criado` aprovou o Pedido, `produto-atualizado` o cancelou e uma referência sem evento foi `Cancelado`.
