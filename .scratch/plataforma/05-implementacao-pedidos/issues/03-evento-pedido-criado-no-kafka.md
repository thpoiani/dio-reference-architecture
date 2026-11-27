# 03: Evento pedido criado no Kafka

**What to build:** um aluno cria um pedido e lê no Kafka o fato correspondente. O anúncio sai do papel e passa a ser observável como CloudEvents 1.0 structured em JSON, com o mesmo padrão de envelope já usado pelo catálogo.

**Blocked by:** 01 (Criação e consulta de pedidos), 02 (Validação síncrona no catálogo)

**Status:** ready-for-agent

- [x] `POST /pedidos` publica o fato `pedido-criado` no tópico `dio.pedidos.v1` como CloudEvents 1.0 structured em JSON.
- [x] O envelope traz `specversion`, `type`, `source`, `id`, `time` e `datacontenttype`, e `data` traz o identificador do pedido e a referência ao produto.
- [x] O `type` segue `io.dio.pedidos.v1.<fato>` e o `source` é `/pedidos`, conforme o ADR-0013.
- [x] Nenhum fato é publicado quando a criação falha, e nenhuma consulta prévia ao domínio é necessária para montar o evento.
- [x] O Kafka e a verificação dos eventos ficam atrás do profile `mensageria`, mantendo leve o caminho básico.
- [x] A verificação one-shot lê o tópico, usa id único por execução e confirma o envelope e o fato sem schema registry.
- [x] Avro, Apicurio e registro de schemas continuam fora; nenhuma regra de catálogo ou pagamentos entra no evento.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `9959f73`. `CriarPedido` recebe a porta `PublicadorEventos`, persiste o agregado, monta `EventoPedido` a partir do próprio objeto criado e publica antes de devolver a resposta. O teste com `FakePedidoRepository.consultas()` prova que não há consulta prévia, e o repositório que falha na persistência prova que nenhum evento é publicado. `EventoPedidoCloudEventsMapper` monta o envelope com `specversion: 1.0`, `type: io.dio.pedidos.v1.pedido-criado`, `source: /pedidos`, UUID no `id`, `time` do `criadoEm`, `datacontenttype: application/json` e `data` com exatamente `fato`, `pedidoId`, `produtoId` e `estado`. `KafkaPublicadorEventos` usa `KafkaTemplate` com timeout de 2 segundos e o `id` aleatório é gerado no adaptador, conforme o ADR-0013; fora do profile `mensageria`, `NoOpPublicadorEventos` mantém o caminho básico sem Kafka. A instância `pedidos-kafka-indisponivel`, atrás do mesmo profile, aponta para broker inalcançável e prova pela borda o `503 {"erro":"publicacao-indisponivel","estado":"Criado"}` e a ausência do evento no tópico, sem promessa de entrega exatamente uma vez. Revisões Standards e Spec aplicadas antes do commit: `PublicacaoIndisponivel` preserva a causa e o estado atual, a borda passou a devolver `estado` no 503, removemos `acks: all` e `enable.idempotence` por ampliarem o contrato do ADR-0013 e o verificador passou a cobrir o caminho de falha. O conversor de rótulos ficou em `EstadoPedidoMapper`, compartilhado por HTTP e CloudEvents: o ADR-0010 exige conversor explícito na borda HTTP e o ADR-0013 exige o mesmo rótulo em `data.estado`, então uma única tabela de mapeamento evita duplicar a regra sem acoplar o domínio a formato de transporte. Nenhum remote, tag, mudança de visibilidade, Pages, publicação, Avro, schema registry ou serviço de pagamentos foi criado. 19 testes JUnit, os dois verificadores one-shot do Compose e `npm test` na raiz passaram.
