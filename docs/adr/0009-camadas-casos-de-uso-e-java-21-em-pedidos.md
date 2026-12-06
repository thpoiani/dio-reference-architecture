---
title: ADR-0009 — Camadas, casos de uso e Java 21 em pedidos
slug: /0009
status: accepted
hide_table_of_contents: true
---

O [ADR-0003](./0003-decisoes-tecnicas-de-pedidos.md) escolheu Java 21 com Spring Boot e DDD tático para pedidos, mas não separou caso de uso de adaptação HTTP e não registrou por que essa versão é mantida. Decidimos que `api` conterá casos de uso e DTOs imutáveis de entrada e saída, o domínio será puro, e Spring ficará na camada de adaptação. Java 21 é o estado atual do componente, tratado como um serviço existente cuja modernização futura deve ser decidida com evidência.

## Decisões

- **Casos de uso independentes de HTTP.** Cada operação do ciclo de vida é um caso de uso construtível sem request. `api` não importa `@RestController`, JDBC, Kafka ou gRPC.
- **Domínio puro.** O agregado `Pedido`, suas transições e a porta `PedidoRepository` não conhecem Spring, MySQL, Kafka nem o proto do catálogo. Regras de transição ficam no agregado.
- **Portas e adaptadores.** Validação no catálogo e publicação de eventos são portas do domínio; os adaptadores gRPC e Kafka vivem em `infra`. A composição é explícita em uma classe de configuração do Spring.
- **DTOs imutáveis.** Inputs e outputs são `record`s em `api`; requests e responses com validação ficam em `infra/http`, com conversão explícita nos dois sentidos. Nenhum tipo de infraestrutura atravessa para `api` ou `domain`.
- **Identidades como texto nas bordas.** REST, MySQL, gRPC, Kafka e JSON usam `String` para identificadores. Value objects de id seriam generalidade especulativa neste degrau.
- **Java 21 de propósito.** A versão é fixada deliberadamente para representar um componente existente no laboratório. Não é atraso a corrigir nesta etapa, nem promessa de upgrade; é o estado observável que servirá de base para uma discussão futura.

## Modernização futura — decisão explícita, execução fora de escopo

Quando a modernização entrar em pauta, o ponto de partida será evidência, não o rótulo "Java antigo". O método registrado em [How to choose the next safe step in application modernization](https://github.blog/ai-and-ml/github-copilot/how-to-choose-the-next-safe-step-in-application-modernization/) orienta a decisão:

1. **Inventário antes do alvo.** Levantar manifests, lockfiles, pontos de entrada, pin de runtime em imagem/CI/ferramenta local, contratos externos e dependências sem suporte. Registrar cada item como *documented*, *inferred* ou *unverified*; resolver contradições em vez de transformar suposição em achado.
2. **Ordem de tratamento, por componente.** Manter o que ainda funciona, atualizar a versão com suporte, trocar dependência abandonada preservando o desenho, envolver uma interface útil e, só quando não há caminho responsável, reescrever. A ordem não é ranking de esforço: "o código é antigo" não justifica mudança, mas uma vulnerabilidade sem patch ou uma dependência que falha no runtime exigido justifica.
3. **Prova de viabilidade com tempo limitado.** Instalar dependências, compilar, rodar um teste significativo e parar no limite de tempo. Se o componente roda a custo aceitável, capturar comportamento antes de atualizar; se não roda, provar primeiro uma fatia moderna pequena e expandir depois.
4. **Nível de segurança honesto.** Classificar a proteção de regressão entre L0 (sem rede de segurança) e L4 (gate de CI com lint, testes, comportamento e ponta a ponta), dizendo o que é provado e o que permanece como risco.
5. **Procedimento versus política.** Uma skill como [`doc-and-modernize`](https://github.com/github/awesome-copilot/tree/main/skills/doc-and-modernize) pode codificar o procedimento; runtime aprovado, criticidade, risco aceitável e quem aprova a mudança continuam sendo decisões humanas.

OpenRewrite ou uma skill de modernização são ferramentas candidatas para o futuro, não decisões tomadas aqui. Nenhuma é instalada, executada ou citada como plano neste degrau.

## Consequências

Nenhuma modernização de runtime, framework ou dependência é executada neste ADR. O ciclo de vida de pedidos e as traduções de borda ficam testáveis sem Spring, o que também facilita a captura de comportamento caso a modernização seja decidida depois.
