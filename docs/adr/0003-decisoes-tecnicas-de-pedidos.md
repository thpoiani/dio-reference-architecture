---
title: ADR-0003 — Decisões técnicas de pedidos
slug: /0003
status: accepted
hide_table_of_contents: true
---

A [especificação de produto de pedidos](/fundamentos/especificacoes/pedidos) exige ciclo de vida com estados nomeados, criação e consulta, validação síncrona no catálogo e anúncio do pedido criado. As decisões abaixo respondem a cada uma dessas exigências.

## Decisões

- **Java 21 com Spring Boot e MySQL.** O serviço é implementado em Java 21 com Spring Boot e persiste em MySQL. O ciclo de vida do pedido é sequencial e precisa de consultas confiáveis sobre seu próprio estado; o modelo relacional registra transições e consultas com estrutura própria.
- **Contratos.** A criação de pedido é exposta em REST por `POST /pedidos`, com resposta contendo o estado inicial; a consulta é exposta em REST por `GET /pedidos/{id}`, com o estado atual do ciclo de vida. As definições de contrato acompanham a implementação do serviço, não este ADR.
- **Validação no catálogo.** A chamada é gRPC unary ao catálogo, usada como validação síncrona e camada anti-corrupção: o pedido converte sua intenção para o contrato do catálogo e traduz a resposta para os termos de pedidos. O prazo é de 2 segundos; os códigos de status tratados são OK, NOT_FOUND, FAILED_PRECONDITION e UNAVAILABLE.
- **Eventos.** O evento pedido criado é publicado no Kafka com JSON como formato base, para que outros contextos reajam ao registro da intenção sem consultar pedidos.
- **Padrão de domínio.** O contexto adota Domain-Driven Design tático, com agregado de pedido e repositório próprios, sem biblioteca de domínio compartilhada com catálogo ou pagamentos.

## Alternativas consideradas

- **Banco de documentos:** não adotado porque as transições do ciclo de vida pedem consultas e integridade sobre o próprio estado do pedido; o relacional atende a isso sem complexidade adicional.
- **Validação assíncrona por evento:** não adotada porque o pedido precisa da resposta do catálogo antes de avançar; uma reação posterior deixaria o pedido em estado indefinido.

## Consequências

Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado por este ADR. O prazo de 2 segundos faz da disponibilidade da validação no catálogo parte do contrato entre os dois contextos.
