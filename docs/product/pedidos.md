---
title: Pedidos
description: "Especificação de produto de pedidos: ciclo de vida, criação e consulta REST, validação pela projeção local e evento de pedido criado."
keywords:
  - pedidos
  - ciclo de vida do pedido
  - especificação de produto
  - contexto delimitado
  - DIO
slug: /pedidos
domain: Pedidos
hide_table_of_contents: true
---

Pedidos é um contexto delimitado, com linguagem própria para o ciclo de vida da compra. Pedidos coordena o ciclo de vida do pedido para transformar uma intenção de compra em um resultado acompanhável. Fora da responsabilidade ficam o conhecimento de produtos e a reconciliação do resultado do provedor. O domínio possui o ciclo de vida do pedido; deve oferecer criação e consulta, precisa validar a intenção contra a projeção local do Produto, alimentada pelo catálogo, e publica o evento de pedido criado no Kafka como comunicação assíncrona. Nenhuma linguagem, banco ou framework é decidido aqui.

[Ver ADR-0001](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md)

## Informação possuída

| Informação | O que representa para o produto |
| --- | --- |
| Ciclo de vida do pedido | O caminho que a intenção de compra percorre, do registro até o resultado reconhecido pelo produto. |

<details className="fundamento">
<summary>Quais estados o produto precisa reconhecer?</summary>

Os estados que o produto precisa reconhecer são: **Criado**, quando a intenção é registrada; **Validado**, quando a projeção local confirma o que foi pedido; **Concluído**, quando o ciclo termina; e **Cancelado**, quando a intenção deixa de seguir. O produto reconhece esses estados; a forma de representá-los e transicionar fica para o ADR.

</details>

## Contratos exigidos

- **Criação de pedido (REST):** o domínio deve permitir registrar a intenção de compra. Esta é uma obrigação de criação; campos, rotas e implementação ficam para o ADR.
- **Consulta de pedido (REST):** o domínio deve permitir acompanhar o ciclo de vida do pedido. Esta é uma obrigação de consulta; o acompanhamento do desfecho ao cliente por SSE fica para o ADR.
- **Validação da referência:** antes de avançar, o pedido precisa confirmar que o que foi pedido existe e está disponível. Essa necessidade é síncrona: quem coordena o pedido precisa da resposta para continuar. O [ADR-0020](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0020-projecao-de-produtos-em-pedidos.md) decidiu que a resposta vem da projeção local de Produto, alimentada pelos fatos do catálogo; a consulta ao dono do Produto no momento da decisão ficou fora do caminho.

<details className="fundamento">
<summary>Por que a validação é síncrona?</summary>

O pedido não pode avançar sem saber se o que foi pedido existe e está disponível. A resposta precisa estar disponível no momento da decisão. O que o [ADR-0020](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0020-projecao-de-produtos-em-pedidos.md) mudou foi a origem dessa resposta: a projeção local é lida de forma síncrona, embora tenha sido atualizada de forma assíncrona pelos eventos do catálogo. O pedido não reage a um evento para mudar de estado.

</details>

## Eventos exigidos

O produto precisa que o registro da intenção seja anunciado sem exigir que outros contextos consultem pedidos. Por isso o domínio publica **pedido criado** no Kafka como comunicação assíncrona: o fato de que um pedido foi registrado, com os dados necessários para que outros contextos reajam a ele. O formato da mensagem e o esquema ficam para o ADR.

<details className="fundamento">
<summary>O que o evento comunica?</summary>

Um fato que já aconteceu no pedido. Quem precisar reagir a ele decide o que fazer; o domínio que publicou o evento não precisa conhecer esses consumidores.

</details>

## O que não é decidido aqui

Nenhuma linguagem, banco ou framework é decidido aqui. Também não há escolha de contrato versionado, esquema de mensagem, migração ou infraestrutura. Estas são exigências de produto; as decisões técnicas vêm no [ADR-0003](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0003-decisoes-tecnicas-de-pedidos.md).

<details className="fundamento">
<summary>Então o Kafka é uma decisão técnica?</summary>

Não neste documento: a comunicação assíncrona é uma exigência do produto e o canal aparece na topologia de referência. A decisão de como publicar, com que formato e com que infraestrutura pertence ao ADR de domínio.

</details>

## Aprofundamento

- [ADR-0001 — Papel dos componentes no SaaS](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md)
- [Especificação de produto — catálogo](/fundamentos/especificacoes/catalogo)
- [DIO](https://www.dio.me/?utm_source=dio-reference-architecture&utm_medium=referral&utm_campaign=arquitetura-evolutiva-system-design) — onde a série acontece.
- [AWS Well-Architected Framework](https://aws.amazon.com/pt/architecture/well-architected/) — referência para os pilares discutidos ao longo da série.
- [CNCF Landscape](https://landscape.cncf.io/) — mapa do ecossistema de ferramentas por categoria.
- [Martin Fowler](https://martinfowler.com/) — artigos sobre decisões de arquitetura e design evolutivo.
- [Mark Richards](https://www.developertoarchitect.com/) — material sobre padrões de arquitetura de software.
