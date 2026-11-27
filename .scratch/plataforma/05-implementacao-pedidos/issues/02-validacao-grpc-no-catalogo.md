# 02: Validação síncrona no catálogo

**What to build:** um aluno provoca a validação de um pedido e vê o ciclo de vida mudar conforme a resposta do catálogo. Pedidos consome o contrato gRPC já publicado pelo catálogo e traduz os códigos para termos próprios, sem conhecer o modelo do outro contexto.

**Blocked by:** 01 (Criação e consulta de pedidos)

**Status:** ready-for-agent

- [x] `POST /pedidos/{id}/validacao` dispara a validação e devolve o estado atual do pedido, conforme o ADR-0010.
- [x] O serviço de pedidos chama `catalogo.validacao.v1.ValidacaoCatalogo/ValidarProduto` por gRPC unário, com prazo de 2 segundos aplicado no cliente.
- [x] A resposta `OK` transiciona o pedido de Criado para Validado, observável por `GET /pedidos/{id}`.
- [x] `NOT_FOUND` e `FAILED_PRECONDITION` transicionam o pedido para Cancelado, sem inventar termos do catálogo no domínio de pedidos.
- [x] `UNAVAILABLE` é tratado como falha de dependência: o estado do pedido permanece Criado e a borda responde com erro explícito.
- [x] A tradução entre o contrato do catálogo e o domínio de pedidos fica em uma camada anti-corrupção, testada com fake da porta, sem subir gRPC nos testes de caso de uso.
- [x] O caminho básico continua com apenas MySQL, pedidos e os componentes já necessários do catálogo; cenários de dependência falha ficam atrás de profile.
- [x] A verificação one-shot observa apenas as bordas REST e o contrato gRPC do catálogo, sem assertiva sobre estrutura interna.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `fa47892`. O proto do catálogo foi copiado sem alteração para `services/pedidos/proto`, as classes Java são geradas no build e o adaptador `GrpcReferenciaValidator` aplica `withDeadlineAfter(2, SECONDS)` antes da chamada unária. `ReferenciaValidator` e `ResultadoValidacao` permanecem no domínio; `ResultadoValidacaoMapper` converte `disponivel`, `NOT_FOUND`, `FAILED_PRECONDITION`, `UNAVAILABLE` e `DEADLINE_EXCEEDED` sem deixar tipo de gRPC atravessar para `api` ou `domain`. Status fora do contrato não é traduzido, para não ampliar a decisão do ADR-0003. `ValidarPedido` leva `Criado` a `Validado` ou `Cancelado`, não altera o estado em falha de dependência e devolve o estado atual sem nova chamada quando a validação já terminou. A borda responde `200`, `404` para pedido inexistente e `503` com `{"erro":"validacao-indisponivel","estado":"Criado"}` quando o catálogo falha. Revisões Standards e Spec aplicadas antes do commit: testes JUnit isolados para a tradução, tratamento de `404` e revalidação na borda, remoção do mapeamento amplo de status, extração de âncoras no Compose e redução da duplicação no verificador. A instância `pedidos-indisponivel`, atrás do profile `verificacao`, aponta para `catalogo-indisponivel` e prova `UNAVAILABLE` sem hook de teste. Nenhum remote, tag, mudança de visibilidade, Pages, publicação, serviço de pagamentos, Avro ou schema registry foi criado. `mvn test`, `npm test` na raiz e o verificador one-shot do Compose passaram com os quatro resultados observados pelas bordas.
