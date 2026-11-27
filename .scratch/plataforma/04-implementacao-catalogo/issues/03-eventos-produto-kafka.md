# 03: Eventos de produto no Kafka

**What to build:** um aluno provoca uma mudança didática no catálogo e lê no Kafka o fato correspondente. Os Eventos deixam de ser desenho no papel e passam a ser fatos observáveis, publicados em JSON como decidido no ADR-0002.

**Blocked by:** 01 (Consulta de produtos e relacionamentos)

**Status:** ready-for-agent

- [x] O laboratório aceita uma operação didática de escrita para incluir produto, atualizar produto e alterar Produto relacionado.
- [x] Os fatos `produto criado`, `produto atualizado` e `relacionamento alterado` são publicados no Kafka em JSON.
- [x] Cada evento carrega os identificadores envolvidos e o fato ocorrido, sem exigir consulta prévia ao catálogo.
- [x] O componente de mensageria fica atrás de profile, e o caminho básico do laboratório continua leve.
- [x] Um consumidor one-shot verifica os eventos no tópico; nenhum diretório de scripts é criado.
- [x] Avro, registro de schemas e eventos de pedidos ou pagamentos não aparecem nesta fatia.
- [x] Os eventos usam envelope CloudEvents 1.0 structured no tópico `dio.catalogo.produto.v1`, com `type`, `source`, `id`, `time` e `data` legíveis em JSON, conforme ADR-0006.
- [x] A escrita passa por casos de uso em `api` com DTOs imutáveis de input/output; controllers, validação e DTOs de request/response ficam em `infra/http`, conforme ADR-0005.
- [x] As imagens Node usam runtime distroless nonroot com Node 26, conforme ADR-0007.
- [x] Casos de uso e adaptador HTTP são testados em TDD com `node:test`, nos seams acordados no ADR-0008; o verificador one-shot permanece como seam externo.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `4ab55e6`. Os fatos `produto-criado`, `produto-atualizado` e `relacionamento-alterado` são publicados no tópico `dio.catalogo.produto.v1` como CloudEvents 1.0 structured: `type` segue `io.dio.catalogo.produto.v1.<fato>`, `source` é `/catalogo` e `data` traz `produtoId`, `categoriaId`, `relacionadoId` e os atributos da mudança. Os casos de uso ficam em `api` com DTOs imutáveis de input/output; controllers, validação de request e DTOs de request/response ficam em `infra/http`, com conversão explícita nos dois sentidos e nenhum tipo de infra vazando para `api` ou `domain`. A criação de um id já existente responde `409` e um `PATCH` vazio responde `400`, para que nenhum fato seja anunciado sem ter ocorrido. As decisões foram registradas nos ADRs 0005 a 0008. Revisão nos eixos Standards e Spec aplicada antes do commit: o evento passou a carregar `categoriaId`, a verificação one-shot usa id único por execução, a assertiva exata do conjunto semeado foi preservada, a cobertura TDD inclui consultas e todos os métodos do adaptador HTTP, e `data.fato` foi alinhado ao ADR-0006. `npm test` do catálogo passou com 20 testes, `npm run build` e `npm test` do site passaram, `podman compose config --quiet` validou, os profiles `verificacao` e `mensageria` retornaram 0 em duas execuções e o caminho básico continuou com apenas Neo4j e catálogo. Nenhum serviço de pedidos, Avro, registro de schemas, remote, tag, visibilidade pública, publicação ou ticket 04 foi criado.
- 2026-11-27: refinamento de layout no commit `b2ae8e4`, sem mudança de comportamento. Cada DTO passou a ter arquivo próprio em `api/dtos/inputs`, `api/dtos/outputs`, `infra/http/dto/requests` e `infra/http/dto/responses`, com importação direta da classe e sem `index.ts`. Os adaptadores foram separados em `infra/repositories/neo4j` e `infra/events/kafka`, ao lado de `infra/http` e `infra/grpc`. O ADR-0005 registra a convenção. Os 20 testes do catálogo, o build e os testes do site e os dois verificadores one-shot do Compose continuaram verdes após a reconstrução das imagens.
