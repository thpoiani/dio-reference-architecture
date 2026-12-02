---
title: ADR-0002 — Decisões técnicas do catálogo
slug: /0002
status: accepted
hide_table_of_contents: true
---

A [especificação de produto do catálogo](/fundamentos/especificacoes/catalogo) exige relacionar produtos, categorias e produtos relacionados, consultar a oferta, validar pedidos e anunciar mudanças. As decisões abaixo respondem a cada uma dessas exigências.

## Decisões

- **Node.js com NestJS e Neo4j.** O domínio é implementado em Node.js com NestJS e persiste em Neo4j. A necessidade de relacionar produtos, categorias e produtos relacionados aparece em toda a especificação; o grafo mantém o relacionamento como parte do modelo, em vez de derivá-lo de junções. Node.js com NestJS dá ao contexto uma estrutura de serviço independente, sem exigir a mesma linguagem dos outros domínios.
- **Contratos.** A consulta de produtos é exposta em REST com leitura de produtos e relacionamentos; a validação para pedidos é exposta em gRPC como chamada unária de validação. As definições de contrato acompanham a implementação do serviço, não este ADR.
- **Eventos.** Os eventos de produto são publicados no Kafka com JSON como formato base. Avro com registro de schemas fica como discussão futura, não como decisão deste degrau.
- **Migrações.** Liquibase é o mecanismo único de migração, inclusive para o grafo, por meio da extensão mantida pela comunidade; a imagem do banco precisa incluir essa extensão.
- **Padrão de domínio.** O contexto adota Domain-Driven Design tático, com agregados e repositórios próprios, sem biblioteca de domínio compartilhada com pedidos ou pagamentos.

## Alternativas consideradas

- **Banco relacional:** não adotado porque as consultas de relacionamento entre produtos e categorias virariam junções sucessivas; o grafo preserva o relacionamento como informação do domínio.
- **Outro formato de evento:** Avro com registro de schemas não foi adotado agora porque o laboratório prioriza legibilidade e baixo atrito. Fica como módulo bônus, sem alterar o formato base desta etapa.

## Consequências

Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado por este ADR.
