---
title: Catálogo
description: "Especificação de produto do catálogo: responsabilidades, informações possuídas, contratos REST e gRPC e eventos de produto."
keywords:
  - catálogo
  - produto
  - especificação de produto
  - contexto delimitado
  - DIO
slug: /catalogo
domain: Catálogo
hide_table_of_contents: true
---

Catálogo é um contexto delimitado, com linguagem própria para o conhecimento que possui. O catálogo expõe e mantém o conhecimento de produtos para que a oferta da empresa possa ser descoberta e validada por outros contextos. Fora da responsabilidade ficam a coordenação da compra, o estado do pedido e a reconciliação de cobranças. O domínio possui produtos, categorias e produtos relacionados; deve oferecer consulta e validação síncrona, além de publicar eventos de produto no Kafka como comunicação assíncrona. Nenhuma linguagem, banco ou framework é decidido aqui.

[Ver ADR-0001](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md)

## Informação possuída

| Informação | O que representa para o produto |
| --- | --- |
| Produto | A oferta que a empresa disponibiliza e que pode ser descoberta. |
| Categoria | O agrupamento que organiza produtos e permite navegação. |
| Produto relacionado | Outro produto conectado a um produto, usado para recomendar ou complementar a oferta. |

<details className="fundamento">
<summary>Por que relacionamentos fazem parte do domínio?</summary>

Uma oferta raramente aparece sozinha: ela complementa, substitui ou sugere outras ofertas. Relacionar produtos é parte do conhecimento que o catálogo possui, não um detalhe de interface.

</details>

## Contratos exigidos

- **Consulta de produtos (REST):** o domínio deve permitir consultar produtos e suas relações para quem precisa exibir a oferta. Esta é uma obrigação de consulta; campos, rotas e implementação ficam para o ADR.
- **Validação para pedidos (gRPC):** o domínio deve oferecer ao contexto de pedidos uma forma síncrona de validar se o que está sendo pedido existe e está disponível. A sintaxe e a implementação ficam para o ADR.

<details className="fundamento">
<summary>Por que dois contratos?</summary>

Consultar e validar são necessidades diferentes: a primeira serve a quem mostra o catálogo; a segunda serve a quem precisa decidir se um pedido pode seguir. O produto exige as duas capacidades, mas não define como serão implementadas.

</details>

## Eventos exigidos

O produto precisa comunicar mudanças no conhecimento de catálogo sem exigir que o pedido pergunte por elas. Por isso o domínio publica **eventos de produto no Kafka** como comunicação assíncrona: produto criado, produto atualizado e relacionamento alterado são exemplos do que precisa ser anunciado. O formato da mensagem e o esquema ficam para o ADR.

<details className="fundamento">
<summary>O que o evento comunica?</summary>

Um fato que já aconteceu no catálogo. Quem precisar reagir a ele decide o que fazer; o domínio que publicou o evento não precisa conhecer esses consumidores.

</details>

## O que não é decidido aqui

Nenhuma linguagem, banco ou framework é decidido aqui. Também não há escolha de contrato versionado, esquema de mensagem, migração ou infraestrutura. Estas são exigências de produto; as decisões técnicas vêm no [ADR-0002](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0002-decisoes-tecnicas-do-catalogo.md).

<details className="fundamento">
<summary>Então o Kafka é uma decisão técnica?</summary>

Não neste documento: a comunicação assíncrona é uma exigência do produto e o canal aparece na topologia de referência. A decisão de como publicar, com que formato e com que infraestrutura pertence ao ADR de domínio.

</details>

## Aprofundamento

- [ADR-0001 — Papel dos componentes no SaaS](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md)
- [DIO](https://www.dio.me/?utm_source=dio-reference-architecture&utm_medium=referral&utm_campaign=arquitetura-evolutiva-system-design) — onde a série acontece.
- [AWS Well-Architected Framework](https://aws.amazon.com/pt/architecture/well-architected/) — referência para os pilares discutidos ao longo da série.
- [CNCF Landscape](https://landscape.cncf.io/) — mapa do ecossistema de ferramentas por categoria.
- [Martin Fowler](https://martinfowler.com/) — artigos sobre decisões de arquitetura e design evolutivo.
- [Mark Richards](https://www.developertoarchitect.com/) — material sobre padrões de arquitetura de software.
