---
title: Glossário da linguagem ubíqua
description: "Glossário da linguagem ubíqua do laboratório: contexto delimitado, produto, pedido, pagamento, evento e comando."
keywords:
  - glossário
  - linguagem ubíqua
  - contexto delimitado
  - DIO
slug: /
hide_table_of_contents: true
---

# Glossário da linguagem ubíqua

<p className="dio-kicker">termos derivados das especificações e dos ADRs</p>

Os termos abaixo têm significado único nas especificações de produto e nos ADRs de domínio. Produto, categoria, pedido e pagamento vêm do produto; Evento e Comando nomeiam as duas formas de comunicação já descritas nos documentos: o fato anunciado e a solicitação com resposta esperada. Nomes de estruturas de código, esquemas de mensagem e infraestrutura ainda não implementados não são termos deste glossário.

| Termo | Domínio | Definição |
| --- | --- | --- |
| Produto | Catálogo | A oferta que a empresa disponibiliza e que pode ser descoberta. |
| Categoria | Catálogo | O agrupamento que organiza produtos e permite navegação. |
| Produto relacionado | Catálogo | Outro produto conectado a um produto, usado para recomendar ou complementar a oferta. |
| Produto criado | Catálogo | O evento que anuncia a inclusão de um produto na oferta. |
| Produto atualizado | Catálogo | O evento que anuncia a mudança em um produto da oferta. |
| Relacionamento alterado | Catálogo | O evento que anuncia a mudança em um produto relacionado. |
| Evento de produto | Catálogo | Fato do catálogo anunciado sem exigir consulta prévia; inclui produto criado, produto atualizado e relacionamento alterado. |
| Pedido | Pedidos | A intenção de compra que percorre um ciclo de vida. |
| Projeção de Produto | Pedidos | Cópia local e somente leitura usada para validar a referência; o catálogo continua sendo o dono do Produto. |
| Ciclo de vida do pedido | Pedidos | O caminho que a intenção de compra percorre, do registro até o resultado reconhecido pelo produto. |
| Criado | Pedidos | Estado em que a intenção de compra é registrada. |
| Validado | Pedidos | Estado em que a projeção local confirma o que foi pedido. |
| Concluído | Pedidos | Estado em que o ciclo termina. |
| Cancelado | Pedidos | Estado em que a intenção deixa de seguir. |
| Pedido criado | Pedidos | O evento que anuncia o registro da intenção de compra. |
| Pagamento | Pagamentos | O resultado reconhecido da cobrança. |
| Resultado do provedor | Pagamentos | A confirmação ou falha da cobrança que o domínio precisa reconhecer. |
| Pagamento aprovado | Pagamentos | O evento que anuncia a confirmação da cobrança. |
| Pagamento falhado | Pagamentos | O evento que anuncia a falha da cobrança. |
| Evento | Catálogo, pedidos e pagamentos | Um fato que já aconteceu e é anunciado sem destinatário específico. |
| Comando | Catálogo, pedidos e pagamentos | Solicitação dirigida a um contexto para executar uma ação, como criar pedido, validar no catálogo ou autorizar pagamento, com resposta esperada. |

## O que não se confunde com o quê

- **Pedido não é produto.** Produto é a oferta; pedido é a intenção de compra dessa oferta.
- **Categoria não é produto.** Categoria organiza produtos para navegação; não é a oferta em si.
- **Pagamento não é pedido.** Pedido coordena a intenção; pagamento registra o resultado da cobrança dessa intenção.
- **Pedido não é comando.** Pedido é a intenção de compra que o produto acompanha; comando é a solicitação dirigida a um contexto.
- **Evento não é comando.** Evento comunica um fato que já aconteceu; comando solicita uma ação com resposta esperada. O pedido é a intenção; `pedido criado` é o evento que a anuncia.

## Origem dos termos

- [Catálogo](/fundamentos/especificacoes/catalogo)
- [Pedidos](/fundamentos/especificacoes/pedidos)
- [Pagamentos](/fundamentos/especificacoes/pagamentos)
- [ADR-0001 — Papel dos componentes no SaaS](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md)
- [ADR-0002 — Decisões técnicas do catálogo](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0002-decisoes-tecnicas-do-catalogo.md)
- [ADR-0003 — Decisões técnicas de pedidos](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0003-decisoes-tecnicas-de-pedidos.md)
- [ADR-0004 — Decisões técnicas de pagamentos](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0004-decisoes-tecnicas-de-pagamentos.md)
- [ADR-0020 — Projeção de Produtos em pedidos](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0020-projecao-de-produtos-em-pedidos.md)
