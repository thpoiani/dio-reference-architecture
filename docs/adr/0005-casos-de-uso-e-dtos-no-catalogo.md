---
title: ADR-0005 — Casos de uso e DTOs no catálogo
slug: /0005
status: accepted
hide_table_of_contents: true
---

O [ADR-0002](./0002-decisoes-tecnicas-do-catalogo.md) fixou NestJS para o catálogo, mas não separou o que é caso de uso do que é adaptação HTTP. A implementação inicial deixou controllers na camada `api` e decorators do NestJS no domínio. Decidimos que `api` conterá somente casos de uso e DTOs de entrada e saída imutáveis, sem tipo de framework, banco ou mensageria; controllers, validação de request e DTOs de request/response ficam em `infra/http`, e a composição é feita por factories explícitas no módulo do NestJS.

## Decisões

- **Casos de uso independentes de HTTP.** Cada operação didática de escrita é um caso de uso com `Input` e `Output` próprios, construíveis sem request. A camada `api` não importa `@nestjs/common`, `kafkajs` ou `neo4j-driver`.
- **Adaptador HTTP na infraestrutura.** Controllers do NestJS, DTOs de request com validação e conversão para `Input` ficam em `infra/http`. A conversão de `Output` para response também acontece lá. Nenhum tipo da infraestrutura atravessa para `api` ou `domain`.
- **DTOs imutáveis.** Inputs e outputs usam construtor privado, campos `readonly` e factory estática; o adaptador valida o request antes de construir o input.
- **Domínio puro.** Entidades, repositório, eventos e portas do domínio não conhecem NestJS, Neo4j nem Kafka. A decisão de situação e a data do evento também são funções do domínio, para que caso de uso e adaptador gRPC não a decidam duas vezes.
- **Mecânica comum explicitamente extraída.** `api/use-cases/publicar-fato.ts` registra o instante, publica o fato e monta o output; a regra de cada caso de uso permanece no caso de uso. Fakes compartilhados ficam em `api/use-cases/fakes.ts`.
- **Identidades como string nas bordas.** REST, gRPC, Neo4j e JSON usam `string`; value objects de id seriam generalidade especulativa neste degrau. O par `produtoId`/`relacionadoId` é um único tipo no domínio (`RelacionamentoIds`) para não viajar solto pela porta do repositório.

## Alternativas consideradas

- **Manter controllers em `api`:** rejeitado porque o caso de uso passa a depender do ciclo de vida HTTP e não pode ser chamado por outro adaptador sem carregar o framework.
- **Anotar o domínio com `@Injectable()`/`@Inject()`:** rejeitado porque acopla regras de negócio ao container do NestJS e impede testar o caso de uso com fakes em memória.

## Consequências

A composição ganha factories explícitas no módulo do NestJS e um arquivo de mapeamento por adaptador. Casos de uso passam a ser testáveis sem subir o serviço; a validação HTTP continua responsabilidade do adaptador. Cada DTO de input, output, request e response vive em seu próprio arquivo, em `dtos/inputs`, `dtos/outputs`, `dto/requests` e `dto/responses`, e cada consumo importa a classe diretamente, sem barrel. Os adaptadores seguem o mesmo critério de separação por responsabilidade: `infra/repositories/neo4j`, `infra/events/kafka`, `infra/http` e `infra/grpc`.
