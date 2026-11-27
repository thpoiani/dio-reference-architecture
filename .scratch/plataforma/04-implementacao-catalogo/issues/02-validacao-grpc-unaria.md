# 02: Validação gRPC unary para pedidos

**What to build:** um aluno chama a borda gRPC do catálogo e recebe uma resposta explícita sobre a existência e a disponibilidade de um Produto. A validação acontece sem que Pedidos precise conhecer o modelo do catálogo, e o comportamento é verificável por um cliente externo.

**Blocked by:** 01 (Consulta de produtos e relacionamentos)

**Status:** ready-for-agent

- [ ] A chamada unária responde `OK` para Produto existente e disponível.
- [ ] A chamada responde `NOT_FOUND` para Produto ausente.
- [ ] A chamada responde `FAILED_PRECONDITION` para Produto existente mas indisponível.
- [ ] A chamada responde `UNAVAILABLE` quando a dependência necessária para validar falha.
- [ ] A resposta respeita o prazo de 2 segundos registrado no ADR-0003 como parte do contrato entre os contextos.
- [ ] A validação usa termos do catálogo e não depende de modelo, biblioteca ou código de Pedidos.
- [ ] A verificação roda por cliente one-shot no Compose, sem criar serviço de pedidos e sem assertivas sobre estrutura interna.
- [ ] Nenhuma nova decisão de stack ou de formato de evento é introduzida; o JSON continua como formato base.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.
