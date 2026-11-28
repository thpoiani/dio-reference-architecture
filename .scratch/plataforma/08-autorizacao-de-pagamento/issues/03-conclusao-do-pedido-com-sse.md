# 03: Conclusão do Pedido e resposta por SSE

**What to build:** pedidos envia o comando de autorização, encerra o Ciclo de vida do pedido com o resultado e transmite as transições ao cliente por SSE. `POST /pedidos` passa a devolver `202`, e a indisponibilidade do provedor não altera o estado do Pedido.

**Blocked by:** 02 (Autorização de pagamentos com idempotência e fatos).

**Status:** closed

- [x] A porta de autorização vive no domínio de pedidos; o adaptador gRPC em `infra` aplica deadline de 3 segundos e traduz falhas sem vazar detalhe de transporte.
- [x] Aprovação leva `Validado → Concluído`; falha leva `Validado → Cancelado`; indisponibilidade mantém o estado e produz `503 pagamento-indisponivel`.
- [x] `POST /pedidos` responde `202` com `Location: /pedidos/{id}` e corpo com `id`, `produtoId` e estado `Criado`.
- [x] `POST /pedidos/{id}/validacao` continua validando no catálogo por gRPC e, quando aceita, dispara a autorização.
- [x] `GET /pedidos/{id}/eventos` emite `text/event-stream`, começa com o estado atual, emite cada transição e fecha no estado terminal.
- [x] Reconexão ao stream volta a ler o estado atual; nenhuma porta nova é publicada no host.
- [x] O SSE expõe apenas `pedidoId`, `estado` e `pagamentoId` no evento terminal, sem `token`, valor ou motivo do provedor.
- [x] A validação gRPC no catálogo permanece intacta; nenhum consumidor de evento é adicionado em pedidos.
- [x] Testes JUnit com fake da porta de autorização são escritos antes da implementação e cobrem as três transições e a inalteração do estado na indisponibilidade; a reconexão do stream é provada pelo verificador one-shot.
- [x] Verificador one-shot do Compose prova `202`, primeiro evento, transição terminal, fechamento do stream e `503 pagamento-indisponivel`.

## Comments

- 2026-11-28: implementado no commit `0e63540`. A porta `AutorizacaoPagamentos` vive em `domain`; `GrpcAutorizacaoPagamentos` aplica deadline de 3 s e `ResultadoAutorizacaoMapper` falha alto diante de resultado fora do contrato, reservando `INDISPONIVEL` para falha de transporte. `AutorizarPedido` e `ConcluirPedido` levam `Validado → Concluído` ou `Validado → Cancelado`; indisponibilidade mantém o estado e devolve `503 pagamento-indisponivel`. `POST /pedidos` passou a `202` com `Location`, e `GET /pedidos/{id}/eventos` emite o estado atual, cada transição e o fechamento no estado terminal, expondo apenas `pedidoId`, `estado` e `pagamentoId` no evento final. JUnit cobre transições, mapper e eventos; o verificador one-shot cobre também a reconexão e o stream fechado, sem hook de teste na aplicação.
