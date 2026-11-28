# 01: Contrato de autorização e provedor simulado

**What to build:** o comando `AutorizarPagamento` passa a existir como contrato gRPC copiado em pedidos, e um provedor simulado responde de forma determinística às chamadas feitas por pagamentos. A especificação de produto de pagamentos e o glossário são ajustados à nova regra de negócio, sem criar novo ADR além do ADR-0019.

**Blocked by:** ADR-0019 (aceito). Pode começar imediatamente.

**Status:** closed

- [x] O `.proto` define `AutorizarPagamento` com `pedidoId`, `valor`, `moeda` e `token` na requisição, e `pagamentoId`, `resultado` e `motivo` na resposta, sem campo de cartão.
- [x] O contrato é copiado sem alteração para o diretório de proto de pedidos, sem biblioteca compartilhada entre os serviços.
- [x] O provedor simulado roda como serviço do Compose fora dos três contextos e devolve `aprovado` ou `falhado` pelo prefixo do `token`, sem aleatoriedade.
- [x] O provedor não conhece Produto, Pedido, regra de negócio ou dado de cartão, e não publica evento.
- [x] A especificação de produto de pagamentos descreve a cobrança iniciada por Comando e deixa de exigir webhook como ponto de entrada; a de pedidos registra o acompanhamento por SSE como forma de consulta.
- [x] O glossário passa a citar a autorização de pagamento como exemplo de Comando, sem adicionar termo novo.
- [x] A fronteira PCI fica registrada no material: CDE restrita, `token` opaco, mTLS na topologia alvo e ausência de certificados reais no laboratório.
- [x] Testes escritos antes da implementação cobrem o contrato e as duas respostas determinísticas do provedor.
- [x] `npm test`, pytest, testes Java e `git diff --check` permanecem verdes.

## Comments

- 2026-11-28: implementado no commit `0e63540`. `services/pagamentos/proto/autorizacao.proto` define `AutorizarPagamento(pedidoId, valor, moeda, token)` e a resposta com `pagamentoId`, `resultado` e `motivo`, sem PAN ou CVV; o arquivo foi copiado sem alteração para `services/pedidos/proto/`, sem biblioteca compartilhada. `platform/provedor-stub/` roda fora dos três contextos, devolve `aprovado` ou `falhado` pelo prefixo do `token` e não conhece Produto, Pedido, regra de negócio ou dado de cartão. `docs/product/pagamentos.md`, `docs/product/pedidos.md` e `docs/glossary/GLOSSARY.md` passaram a descrever Comando, SSE e fronteira PCI sem criar ADR novo: CDE restrita, `token` opaco, mTLS na topologia alvo e nenhum certificado real no laboratório. Testes do contrato e do provedor entraram em `npm test` e no workflow `pagamentos.yml`; suíte completa e `git diff --check` verdes.
