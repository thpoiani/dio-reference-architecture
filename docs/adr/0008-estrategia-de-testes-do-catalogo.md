---
title: ADR-0008 — Estratégia de testes do catálogo
slug: /0008
status: accepted
hide_table_of_contents: true
---

O spec de implementação definiu o limite externo do Compose como seam principal de aceite. Decidimos complementar esse seam com testes unitários escritos em TDD nos casos de uso e no adaptador HTTP, usando o test runner nativo do Node.js.

## Decisões

- **Seams acordados:** casos de uso, testados por `Input`/`Output` com fakes em memória; adaptador HTTP, testado com fake do caso de uso; e verificação one-shot do Compose, que continua como seam externo e autoridade para aceite.
- **Red → green por fatia vertical.** Cada teste é escrito antes do código que o satisfaz; um ciclo por comportamento.
- **`node:test` sem dependência extra.** Os testes usam o runner nativo e compilam junto com o serviço.
- **Sem assertiva sobre estrutura interna como critério de aceite.** Testes unitários protegem transformações e regras; o aceite continua observando REST, gRPC e Kafka.

## Alternativas consideradas

- **Testar repositório ou banco diretamente:** rejeitado porque acopla o teste à infraestrutura e substitui o comportamento observável por detalhe interno.
- **Jest ou Vitest:** rejeitados neste degrau porque `node:test` cobre os seams acordados sem nova dependência.

## Consequências

Mudanças no adaptador HTTP ou no caso de uso passam a ter teste local rápido; a verificação do Compose continua necessária para provar a fatia completa.
