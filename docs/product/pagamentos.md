---
title: Especificação de produto — pagamentos
slug: /pagamentos
domain: Pagamentos
---

## Em 30 segundos

Pagamentos é um contexto delimitado, com linguagem própria para o resultado da cobrança. Pagamentos reconcilia o resultado do provedor para que a confirmação do que foi pedido tenha uma origem confiável. Fora da responsabilidade ficam a decisão sobre a validade do pedido e o conhecimento do que a empresa oferece. O domínio recebe o resultado do provedor por webhook e publica os eventos de aprovação e falha da cobrança como forma de tornar o resultado visível à plataforma. Regras financeiras complexas ficam fora de escopo por decisão didática. Nenhuma linguagem, banco ou framework é decidido aqui.

[Ver ADR-0001](/adr/0001)

## Informação recebida

| Informação | O que representa para o produto |
| --- | --- |
| Resultado do provedor | A confirmação ou falha da cobrança que o domínio precisa reconhecer. |

<details className="fundamento">
<summary>Como o resultado chega?</summary>

O produto exige um webhook do provedor como ponto de entrada. É por esse ponto que o resultado da cobrança chega ao domínio, sem que o provedor precise conhecer a estrutura interna da plataforma. A forma de receber e validar essa chamada fica para o ADR.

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

Nenhuma linguagem, banco ou framework é decidido aqui. Também não há escolha de contrato versionado, esquema de mensagem, migração ou infraestrutura. Estas são exigências de produto; as decisões técnicas vêm no [ADR-0004](/adr/0004).

<details className="fundamento">
<summary>O webhook é uma decisão técnica?</summary>

Não neste documento: o ponto de entrada é uma exigência do produto, pois a plataforma precisa receber o resultado do provedor. Como receber, validar e publicar pertence ao ADR de domínio.

</details>

## Aprofundamento

- [ADR-0001 — Papel dos componentes no SaaS](/adr/0001)
- [Especificação de produto — pedidos](/especificacoes/pedidos)
- [DIO](https://www.dio.me/) — onde a série acontece.
- [AWS Well-Architected Framework](https://aws.amazon.com/pt/architecture/well-architected/) — referência para os pilares discutidos ao longo da série.
- [CNCF Landscape](https://landscape.cncf.io/) — mapa do ecossistema de ferramentas por categoria.
- [Martin Fowler](https://martinfowler.com/) — artigos sobre decisões de arquitetura e design evolutivo.
- [Mark Richards](https://www.developertoarchitect.com/) — material sobre padrões de arquitetura de software.
