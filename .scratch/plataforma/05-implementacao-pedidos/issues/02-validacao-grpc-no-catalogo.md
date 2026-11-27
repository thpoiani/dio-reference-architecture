# 02: Validação síncrona no catálogo

**What to build:** um aluno provoca a validação de um pedido e vê o ciclo de vida mudar conforme a resposta do catálogo. Pedidos consome o contrato gRPC já publicado pelo catálogo e traduz os códigos para termos próprios, sem conhecer o modelo do outro contexto.

**Blocked by:** 01 (Criação e consulta de pedidos)

**Status:** ready-for-agent

- [ ] `POST /pedidos/{id}/validacao` dispara a validação e devolve o estado atual do pedido, conforme o ADR-0010.
- [ ] O serviço de pedidos chama `catalogo.validacao.v1.ValidacaoCatalogo/ValidarProduto` por gRPC unário, com prazo de 2 segundos aplicado no cliente.
- [ ] A resposta `OK` transiciona o pedido de Criado para Validado, observável por `GET /pedidos/{id}`.
- [ ] `NOT_FOUND` e `FAILED_PRECONDITION` transicionam o pedido para Cancelado, sem inventar termos do catálogo no domínio de pedidos.
- [ ] `UNAVAILABLE` é tratado como falha de dependência: o estado do pedido permanece Criado e a borda responde com erro explícito.
- [ ] A tradução entre o contrato do catálogo e o domínio de pedidos fica em uma camada anti-corrupção, testada com fake da porta, sem subir gRPC nos testes de caso de uso.
- [ ] O caminho básico continua com apenas MySQL, pedidos e os componentes já necessários do catálogo; cenários de dependência falha ficam atrás de profile.
- [ ] A verificação one-shot observa apenas as bordas REST e o contrato gRPC do catálogo, sem assertiva sobre estrutura interna.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.
