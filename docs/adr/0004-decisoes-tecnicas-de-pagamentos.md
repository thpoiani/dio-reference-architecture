---
title: ADR-0004 — Decisões técnicas de pagamentos
slug: /0004
status: accepted
hide_table_of_contents: true
---

A [especificação de produto de pagamentos](/fundamentos/especificacoes/pagamentos) exige receber o resultado do provedor por webhook, anunciar aprovação ou falha e manter regras financeiras complexas fora de escopo. As decisões abaixo respondem a cada uma dessas exigências.

## Decisões

- **Python com FastAPI e webhook simulado.** O serviço é implementado em Python com FastAPI e recebe o resultado do provedor por um webhook simulado. A necessidade é receber e reconhecer a confirmação ou a falha da cobrança sem depender de um provedor real; FastAPI mantém esse ponto de entrada pequeno e direto, e o webhook simulado preserva a fronteira entre o contexto interno e o sistema externo.
- **Eventos.** **Pagamento aprovado** e **Pagamento falhado** são publicados no Kafka com JSON como formato base. Cada evento carrega o identificador do pedido e o resultado reconhecido, para que os outros contextos reajam sem consultar pagamentos.
- **Escopo didático.** Regras financeiras complexas ficam fora de escopo por decisão didática: o laboratório reconcilia o resultado recebido, sem cálculo de impostos, conciliação bancária ou estornos.
- **Padrão de domínio.** O contexto adota Domain-Driven Design tático, com agregado de pagamento e repositório próprios, sem biblioteca de domínio compartilhada com catálogo ou pedidos.

## Alternativas consideradas

- **Linguagem diferente:** não adotada porque o laboratório não precisa adotar a estrutura dos outros serviços para receber um resultado simples e controlável.
- **Integração real com provedor:** não adotada porque o laboratório precisa de um resultado controlável e repetível; um provedor real introduziria credenciais, custos e variabilidade fora do objetivo didático.

## Consequências

Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado por este ADR. O webhook simulado torna a forma do resultado do provedor parte do laboratório, não uma integração de produção.
