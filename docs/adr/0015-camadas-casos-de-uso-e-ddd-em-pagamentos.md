---
title: ADR-0015 — Camadas, casos de uso e DDD tático em pagamentos
slug: /0015
status: accepted
hide_table_of_contents: true
---

O [ADR-0004](./0004-decisoes-tecnicas-de-pagamentos.md) escolheu Python com FastAPI, webhook simulado, eventos de pagamento e DDD tático, mas não separou caso de uso de adaptação HTTP nem definiu o que entra no domínio. Decidimos que `api` conterá casos de uso e DTOs imutáveis, `domain` conterá o agregado `Pagamento` e as portas, e FastAPI, PostgreSQL e Kafka ficarão em `infra`, com composição explícita no ponto de entrada.

## Decisões

- **Casos de uso independentes de framework.** Cada operação é construtível sem `Request`, sem FastAPI, sem `psycopg` e sem cliente Kafka. `api` não importa módulos de `infra`.
- **Domínio puro.** O agregado `Pagamento` e as portas `PagamentoRepository` e `PublicadorEventos` não conhecem FastAPI, PostgreSQL, Kafka, Pydantic nem o formato do webhook. O agregado é imutável: o resultado do provedor é reconhecido uma vez e não tem transições posteriores neste degrau.
- **Portas e adaptadores.** O repositório PostgreSQL e o publicador Kafka vivem em `infra`; o caminho básico usa um publicador no-op, sem broker. A composição é explícita em `infra/configuration.py`.
- **DTOs imutáveis.** Inputs e outputs da camada `api` são `@dataclass(frozen=True)`. DTOs de request e response, validação de payload e tradução para o domínio ficam em `infra/http`.
- **Sem biblioteca de domínio compartilhada.** Nenhum tipo de catálogo ou pedidos entra em pagamentos. O identificador do pedido é uma referência em texto, possuída pelo evento, não um agregado estranho.

## Alternativas consideradas

- **Colocar casos de uso nos handlers do FastAPI:** não adotado porque misturaria regra de aplicação com validação de request e tornaria os testes dependentes do framework.
- **Reutilizar tipos de pedidos:** não adotado porque transformaria a referência ao pedido em acoplamento entre contextos.

## Consequências

A estrutura ganha mais arquivos e uma composição explícita. Em troca, os casos de uso podem ser testados com fakes em memória e a borda HTTP pode mudar sem alterar o domínio. Nenhuma infraestrutura é criada por este ADR; a implementação pertence ao spec de execução.
