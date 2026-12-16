---
title: Pagamentos
description: "Especificação de produto de pagamentos: comando de autorização, provedor externo, eventos de aprovação e falha e fronteira PCI."
keywords:
  - pagamentos
  - autorização de pagamento
  - provedor
  - fronteira PCI
  - DIO
slug: /pagamentos
domain: Pagamentos
hide_table_of_contents: true
---

Pagamentos é um contexto delimitado, com linguagem própria para o resultado da cobrança. Pagamentos reconcilia o resultado do provedor para que a confirmação do que foi pedido tenha uma origem confiável. Fora da responsabilidade ficam a decisão sobre a validade do pedido e o conhecimento do que a empresa oferece. O domínio recebe um Comando de autorização, chama o provedor externo por requisição direta e publica os eventos de aprovação e falha da cobrança como forma de tornar o resultado visível à plataforma. Regras financeiras complexas ficam fora de escopo por decisão didática. Nenhuma linguagem, banco ou framework é decidido aqui.

[Ver ADR-0001](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md) · [Ver ADR-0019](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0019-autorizacao-de-pagamento-por-comando-e-fronteira-pci.md)

## Informação recebida

| Informação | O que representa para o produto |
| --- | --- |
| Comando de autorização | A solicitação dirigida a pagamentos para iniciar a cobrança de um pedido. |
| Resultado do provedor | A confirmação ou falha da cobrança que o domínio precisa reconhecer. |

<details className="fundamento">
<summary>Como o resultado chega?</summary>

O resultado vem da resposta da chamada que pagamentos faz ao provedor externo, não de um webhook recebido. Assim a plataforma mantém a decisão em uma fronteira estreita: o provedor não precisa conhecer a estrutura interna da plataforma e o domínio não depende de um evento externo para saber o que aconteceu. A forma de autorizar e publicar fica para o [ADR-0019](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0019-autorizacao-de-pagamento-por-comando-e-fronteira-pci.md).

</details>

## Eventos exigidos

O resultado da cobrança precisa ficar visível sem que cada contexto tenha que consultar pagamentos. O domínio publica **Pagamento aprovado** quando a cobrança é confirmada e **Pagamento falhado** quando a cobrança falha. É por esses eventos que o resultado da cobrança fica visível ao resto da plataforma. São esses os contratos que o domínio expõe; o produto não exige consulta síncrona do estado da cobrança. Formato e esquema ficam para o ADR.

<details className="fundamento">
<summary>Por que dois eventos?</summary>

Aprovação e falha são resultados diferentes para o pedido: um permite concluir o ciclo, o outro exige outro caminho. Publicar os dois como fatos distintos evita que quem consome precise inferir o resultado a partir da ausência de mensagem.

</details>

## Limite didático de escopo

Regras financeiras complexas ficam fora de escopo por decisão didática. O laboratório reconcilia o resultado que o provedor envia; não calcula impostos, não faz conciliação bancária e não implementa estornos. O objetivo é estudar a fronteira entre um contexto interno e um sistema externo, não modelar um sistema financeiro.

<details className="fundamento">
<summary>O que isso muda no laboratório?</summary>

O resultado do provedor é simulado. Isso mantém o estudo concentrado na fronteira entre contextos e na publicação do resultado, sem transformar o laboratório em um domínio financeiro.

</details>

## O que não é decidido aqui

Nenhuma linguagem, banco ou framework é decidido aqui. Também não há escolha de contrato versionado, esquema de mensagem, migração ou infraestrutura. Estas são exigências de produto; as decisões técnicas vêm no [ADR-0004](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0004-decisoes-tecnicas-de-pagamentos.md) e, para a autorização por Comando, no [ADR-0019](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0019-autorizacao-de-pagamento-por-comando-e-fronteira-pci.md).

<details className="fundamento">
<summary>A autorização é uma decisão técnica?</summary>

Não neste documento: a plataforma precisa pedir a cobrança e receber o resultado do provedor. Como autorizar, chamar o provedor e publicar pertence aos ADRs de domínio.

</details>

## Aprofundamento

- [ADR-0001 — Papel dos componentes no SaaS](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md)
- [ADR-0019 — Autorização de pagamento por comando e fronteira PCI](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0019-autorizacao-de-pagamento-por-comando-e-fronteira-pci.md)
- [Especificação de produto — pedidos](/fundamentos/especificacoes/pedidos)
- [DIO](https://www.dio.me/?utm_source=dio-reference-architecture&utm_medium=referral&utm_campaign=arquitetura-evolutiva-system-design) — onde a série acontece.
- [AWS Well-Architected Framework](https://aws.amazon.com/pt/architecture/well-architected/) — referência para os pilares discutidos ao longo da série.
- [CNCF Landscape](https://landscape.cncf.io/) — mapa do ecossistema de ferramentas por categoria.
- [Martin Fowler](https://martinfowler.com/) — artigos sobre decisões de arquitetura e design evolutivo.
- [Mark Richards](https://www.developertoarchitect.com/) — material sobre padrões de arquitetura de software.
