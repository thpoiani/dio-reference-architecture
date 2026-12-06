---
title: ADR-0006 — CloudEvents e nomenclatura de tópicos
slug: /0006
status: accepted
hide_table_of_contents: true
---

O [ADR-0002](./0002-decisoes-tecnicas-do-catalogo.md) decidiu publicar eventos de produto no Kafka com JSON como formato base. Mantemos o JSON, mas passamos a usar o envelope CloudEvents 1.0 em modo structured e uma convenção explícita para nomes de tópicos e tipos. Isso dá identidade, origem e tempo a cada fato sem introduzir registro de schemas.

## Decisões

- **Envelope CloudEvents 1.0 structured.** Toda mensagem é um JSON com `specversion`, `type`, `source`, `id`, `time`, `datacontenttype: application/json` e `data`. O payload de domínio continua em `data`, em JSON.
- **Convenção de tópicos:** `dio.<contexto>.<entidade>.<versão>`. O tópico dos fatos do catálogo é `dio.catalogo.produto.v1`.
- **Convenção de tipos:** `io.dio.<contexto>.<entidade>.<versão>.<fato>`, com sufixo `criado`, `atualizado` ou `relacionamento-alterado`, derivados dos termos do glossário. O `source` é `/catalogo`.
- **`data` carrega identificadores e o fato.** O campo `data.fato` usa os nomes de domínio `produto-criado`, `produto-atualizado` e `relacionamento-alterado`; o `data` inclui `produtoId` e os identificadores envolvidos na operação. O evento é construído a partir da operação que provocou a mudança, sem consulta prévia ao catálogo.
- **Mapa fato→tipo em um só lugar.** `tipoEventoProduto`, em `domain/eventos.ts`, é a única tabela de sufixos; o adaptador Kafka a usa e o verificador one-shot confere `data.fato` e o formato do `type`, sem manter uma segunda tabela.
- **Avro e Apicurio continuam fora.** CloudEvents é envelope, não esquema; nenhum registro de schemas entra nesta etapa.

## Alternativas consideradas

- **Envelope próprio sem CloudEvents:** rejeitado porque cada serviço teria que inventar `id`, `time` e `type`, e a interoperabilidade futura ficaria dependente de convenção tácita.
- **Binary mode:** rejeitado porque o laboratório lê as mensagens diretamente do tópico; o modo structured deixa o fato legível sem ferramentas de header.

## Consequências

O consumidor one-shot passa a validar o envelope e o `data`. Contextos futuros podem reutilizar a convenção sem reabrir esta decisão.
