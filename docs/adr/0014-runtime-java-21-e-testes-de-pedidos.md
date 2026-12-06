---
title: ADR-0014 — Runtime Java 21 e testes de pedidos
slug: /0014
status: accepted
hide_table_of_contents: true
---

O [ADR-0003](./0003-decisoes-tecnicas-de-pedidos.md) fixou Java 21 com Spring Boot e o [ADR-0009](./0009-camadas-casos-de-uso-e-java-21-em-pedidos.md) fixou Java 21 como estado deliberado do componente. Decidimos como esse runtime aparece no build, na imagem, na CI e nos testes, mantendo o laboratório reproduzível e o aceite no limite externo.

## Decisões

- **Java 21 em toda a cadeia.** `pom.xml` fixa `java.version=21`; a imagem de build usa `maven:3.9.11-eclipse-temurin-21`; a imagem final usa `gcr.io/distroless/java21-debian13:nonroot`, conforme ADR-0007; a CI usa `actions/setup-java@v4` com `distribution: temurin` e `java-version: 21`. O JDK local também é fixado em 21 para que o comando `mvn test` tenha o mesmo alvo.
- **Healthcheck pela borda HTTP.** O serviço expõe `GET /health` e o Compose executa a classe `Healthcheck` com `java -cp`, sem shell, `wget` ou `curl`. A classe usa apenas o JDK e é copiada como `.class` para a imagem final; nenhum endpoint de domínio é usado para healthcheck.
- **TDD com JUnit 5 e fakes.** Regras de transição do agregado, casos de uso e tradução da camada anti-corrupção são testados antes do código de produção, com `PedidoRepository`, `ReferenciaValidator` e `PublicadorEventos` falsos em memória. Spring, MySQL, Kafka e gRPC não são iniciados nesses testes.
- **Seam externo continua soberano.** O serviço one-shot do Compose observa `POST/GET /pedidos`, a validação no catálogo e o tópico `dio.pedidos.v1`. Teste interno não substitui a verificação pela borda, e nenhum assertivo sobre arquitetura interna entra como critério de aceite.
- **CI separada por serviço.** `.github/workflows/pedidos.yml` escuta `services/pedidos/**`, `docs/adr/**`, `.github/workflows/pedidos.yml` e `package.json`, executa `mvn -B -f services/pedidos/pom.xml test`, usa `permissions: contents: read` e `persist-credentials: false`, e não publica imagem nem altera visibilidade.
- **Comando único na raiz.** `package.json` ganha `test:pedidos` e passa a incluí-lo em `npm test`, ao lado de layout, catálogo e site.

## Alternativas consideradas

- **Rodar testes JUnit dentro do Compose como one-shot:** rejeitado porque duplicaria o seam externo e tornaria a verificação dependente de artefatos de teste na imagem de produção.
- **Subir Spring context nos testes unitários:** rejeitado porque acoplaria as regras a configuração de infraestrutura e deixaria o ciclo vermelho→verde lento.
- **Java 25 local com `--release 21`:** rejeitado porque o objetivo é simular um componente existente em Java 21, não apenas compilar para ele.

## Consequências

O ciclo TDD cobre as decisões de domínio e tradução com rapidez; a verificação one-shot continua necessária para provar a fatia completa. A CI protege o serviço sem publicar nada e sem exigir permissões de escrita.
