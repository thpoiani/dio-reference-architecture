---
title: ADR-0001 — Papel dos componentes no SaaS
slug: /0001
status: accepted
hide_table_of_contents: true
---

A [necessidade de produto dos três componentes](/componentes) justifica catálogo, pedidos e pagamentos como capacidades comuns de SaaS. Decidimos que cada capacidade é um contexto com responsabilidade própria: catálogo expõe e mantém conhecimento de produtos, pedidos coordena o ciclo de vida do pedido e pagamentos reconcilia o resultado do provedor.

## Fronteiras

- **Catálogo expõe e mantém conhecimento de produtos.** Catálogo não coordena a compra, não guarda estado de pedido e não acompanha cobranças.
- **Pedidos coordena o ciclo de vida do pedido.** Pedidos não guarda o conhecimento de produtos e não reconcilia o resultado do provedor.
- **Pagamentos reconcilia o resultado do provedor.** Pagamentos não decide se o pedido é válido e não substitui o catálogo como fonte do que é oferecido.

## Colaboração por papel

Os componentes colaboram pelo que cada um sabe fazer: o pedido consulta o conhecimento de produtos para saber o que está sendo contratado; o resultado da cobrança volta para a coordenação do pedido. Isto descreve papéis, sem definir sintaxe de contrato, eventos ou tecnologias. A linguagem ubíqua nasce desses papéis:

- **Produto — contexto Catálogo:** o que a empresa oferece e pode ser descoberto.
- **Pedido — contexto Pedidos:** a intenção de compra que percorre um ciclo de vida.
- **Pagamento — contexto Pagamentos:** o resultado reconhecido da cobrança.

## Consequências

Nenhum componente é implementado por este ADR. Não há contrato, banco, migração ou arquivo de composição aqui. Decisões técnicas detalhadas de stack, contrato, evento e persistência ficam explicitamente reservadas para os ADRs de domínio.
