# 02: Autorização de pagamentos com idempotência e fatos

**What to build:** pagamentos passa a servir o comando gRPC, chama o provedor simulado, registra o Pagamento com `pedidoId` como chave de idempotência, devolve o resultado e publica o fato de domínio. O webhook e seu caso de uso são removidos sem deixar código sem uso.

**Blocked by:** 01 (Contrato de autorização e provedor simulado).

**Status:** closed

- [x] O servidor gRPC escuta em porta própria no serviço base, independente do profile `mensageria`.
- [x] O caso de uso chama o provedor, persiste e publica nessa ordem; falha do provedor não persiste nem publica.
- [x] Um mesmo `pedidoId` não gera segunda cobrança: a repetição devolve o Pagamento já registrado sem novo evento.
- [x] Migração Liquibase cria a restrição de unicidade por `pedidoId`, mantendo o `evento_id` derivado dele.
- [x] `pagamento-aprovado` e `pagamento-falhado` mantêm CloudEvents 1.0 em `dio.pagamentos.v1`, com `pagamentoId`, `pedidoId` e `resultado`, sem `token`, valor ou dado de cartão.
- [x] Falha do broker aplica a compensação existente e responde `503` com o resultado, sem aprovar silenciosamente.
- [x] `POST /webhooks/pagamentos`, DTO, mapeador e caso de uso são removidos; `GET /pagamentos/{id}` e `GET /health` permanecem.
- [x] Nenhum log registra `token`, dado de cartão ou payload completo do provedor.
- [x] Pytest escrito antes da implementação cobre aprovação, falha, repetição, indisponibilidade do provedor e falha do broker, com fakes em memória.
- [x] Verificador one-shot do Compose prova os três caminhos pela borda, sem hook de teste no código do serviço.
