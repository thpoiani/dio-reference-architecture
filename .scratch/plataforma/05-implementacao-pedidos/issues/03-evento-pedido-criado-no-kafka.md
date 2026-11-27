# 03: Evento pedido criado no Kafka

**What to build:** um aluno cria um pedido e lê no Kafka o fato correspondente. O anúncio sai do papel e passa a ser observável como CloudEvents 1.0 structured em JSON, com o mesmo padrão de envelope já usado pelo catálogo.

**Blocked by:** 01 (Criação e consulta de pedidos), 02 (Validação síncrona no catálogo)

**Status:** ready-for-agent

- [ ] `POST /pedidos` publica o fato `pedido-criado` no tópico `dio.pedidos.v1` como CloudEvents 1.0 structured em JSON.
- [ ] O envelope traz `specversion`, `type`, `source`, `id`, `time` e `datacontenttype`, e `data` traz o identificador do pedido e a referência ao produto.
- [ ] O `type` segue `io.dio.pedidos.v1.<fato>` e o `source` é `/pedidos`, conforme o ADR-0013.
- [ ] Nenhum fato é publicado quando a criação falha, e nenhuma consulta prévia ao domínio é necessária para montar o evento.
- [ ] O Kafka e a verificação dos eventos ficam atrás do profile `mensageria`, mantendo leve o caminho básico.
- [ ] A verificação one-shot lê o tópico, usa id único por execução e confirma o envelope e o fato sem schema registry.
- [ ] Avro, Apicurio e registro de schemas continuam fora; nenhuma regra de catálogo ou pagamentos entra no evento.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.
