# 03: Eventos de produto no Kafka

**What to build:** um aluno provoca uma mudança didática no catálogo e lê no Kafka o fato correspondente. Os Eventos deixam de ser desenho no papel e passam a ser fatos observáveis, publicados em JSON como decidido no ADR-0002.

**Blocked by:** 01 (Consulta de produtos e relacionamentos)

**Status:** ready-for-agent

- [ ] O laboratório aceita uma operação didática de escrita para incluir produto, atualizar produto e alterar Produto relacionado.
- [ ] Os fatos `produto criado`, `produto atualizado` e `relacionamento alterado` são publicados no Kafka em JSON.
- [ ] Cada evento carrega os identificadores envolvidos e o fato ocorrido, sem exigir consulta prévia ao catálogo.
- [ ] O componente de mensageria fica atrás de profile, e o caminho básico do laboratório continua leve.
- [ ] Um consumidor one-shot verifica os eventos no tópico; nenhum diretório de scripts é criado.
- [ ] Avro, registro de schemas e eventos de pedidos ou pagamentos não aparecem nesta fatia.
- [ ] Os eventos usam envelope CloudEvents 1.0 structured no tópico `dio.catalogo.produto.v1`, com `type`, `source`, `id`, `time` e `data` legíveis em JSON, conforme ADR-0006.
- [ ] A escrita passa por casos de uso em `api` com DTOs imutáveis de input/output; controllers, validação e DTOs de request/response ficam em `infra/http`, conforme ADR-0005.
- [ ] As imagens Node usam runtime distroless nonroot com Node 26, conforme ADR-0007.
- [ ] Casos de uso e adaptador HTTP são testados em TDD com `node:test`, nos seams acordados no ADR-0008; o verificador one-shot permanece como seam externo.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.
