# 02: Validação gRPC unary para pedidos

**What to build:** um aluno chama a borda gRPC do catálogo e recebe uma resposta explícita sobre a existência e a disponibilidade de um Produto. A validação acontece sem que Pedidos precise conhecer o modelo do catálogo, e o comportamento é verificável por um cliente externo.

**Blocked by:** 01 (Consulta de produtos e relacionamentos)

**Status:** ready-for-agent

- [x] A chamada unária responde `OK` para Produto existente e disponível.
- [x] A chamada responde `NOT_FOUND` para Produto ausente.
- [x] A chamada responde `FAILED_PRECONDITION` para Produto existente mas indisponível.
- [x] A chamada responde `UNAVAILABLE` quando a dependência necessária para validar falha.
- [x] A resposta respeita o prazo de 2 segundos registrado no ADR-0003 como parte do contrato entre os contextos.
- [x] A validação usa termos do catálogo e não depende de modelo, biblioteca ou código de Pedidos.
- [x] A verificação roda por cliente one-shot no Compose, sem criar serviço de pedidos e sem assertivas sobre estrutura interna.
- [x] Nenhuma nova decisão de stack ou de formato de evento é introduzida; o JSON continua como formato base.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `12d73bf`. O contrato `catalogo.validacao.v1.ValidacaoCatalogo/ValidarProduto` está em `services/catalogo/proto/validacao.proto`; o adaptador gRPC traduz os resultados do serviço de domínio `ValidacaoProduto` para `OK`, `NOT_FOUND`, `FAILED_PRECONDITION` e `UNAVAILABLE`, sem termos ou código de Pedidos. O prazo de 2s é aplicado pelo servidor a partir de `call.getDeadline()`, com fallback de 2000ms, e toda chamada do verificador também carrega o prazo. O cenário de dependência falha usa uma segunda instância do próprio catálogo, com Neo4j inalcançável, atrás do profile `verificacao`; o caminho básico continua com apenas Neo4j e catálogo. A verificação one-shot observa só REST e gRPC, sem driver, leitura do grafo ou texto livre de erro, e o seed passou a incluir um Produto indisponível para o caso `FAILED_PRECONDITION`. Revisão nos eixos Standards e Spec aplicada antes do commit: prazo passou a ser imposto também no servidor, agulhas de texto livre foram removidas e os componentes opcionais foram para profile. `docker compose config` válido, build do serviço e do site verdes, `docker compose --profile verificacao wait verificacao` retornou 0 e o caminho básico foi conferido com `docker compose ps`. Nenhum serviço de pedidos, tópico do Kafka, Avro, novo ADR, tag, remote ou publicação foi criado.
- 2026-11-27: o ticket 03 adaptou `platform/verify/verify.mjs` para conviver com as escritas didáticas sem enfraquecer os critérios registrados aqui. Os quatro resultados da validação, o prazo de 2 segundos, a consulta de `prod-01` e a unicidade dos três Produtos semeados continuam sendo verificados apenas pelas bordas REST e gRPC. A alteração e o rastro estão no commit `8903cf6`.
