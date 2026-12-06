---
title: ADR-0019 — Autorização de pagamento por comando e fronteira PCI
slug: /0019
status: accepted
hide_table_of_contents: true
---

A [especificação de produto de pagamentos](/fundamentos/especificacoes/pagamentos) exigia um webhook como ponto de entrada do Resultado do provedor, e o [ADR-0004](./0004-decisoes-tecnicas-de-pagamentos.md) manteve pagamentos isolado dos outros contextos. A jornada one-shot do esforço 07 exercitou esse desenho sem alterar fronteiras. Este ADR registra a mudança de regra de negócio pedida para a evolução da série: o Pedido passa a **solicitar** a cobrança, pagamentos passa a **chamar** um provedor externo simulado e o cliente passa a saber do desfecho por SSE. O cenário de estudo é um componente de pagamentos que precisa respeitar o escopo PCI: a decisão prioriza uma fronteira estreita, com dado de pagamento trafegando apenas por canal autenticado e ponta a ponta.

## Decisões

- **Comando gRPC unário `pedidos → pagamentos`.** Depois que a validação no catálogo termina, pedidos chama `AutorizarPagamento` com `pedidoId`, `valor`, `moeda` e um `token` opaco. O contrato é um `.proto` copiado para `services/pedidos/proto`, sem biblioteca compartilhada, no mesmo espírito do [ADR-0012](./0012-camada-anti-corrupção-para-validacao-grpc.md). O prazo é de 3 segundos; `UNAVAILABLE` e `DEADLINE_EXCEEDED` viram `pagamento-indisponivel` na borda de pedidos, sem mudar o estado do Pedido.
- **Pagamentos não consome `pedido-criado`.** O gatilho da cobrança é o comando síncrono, não o Evento de pedido. O fato `pedido-criado` continua sendo publicado e lido por verificadores, mas nenhum contexto o assina. A frase do [ADR-0017](./0017-postgres-migracao-e-preparacao-para-cdc.md) sobre a ausência de consumidor de `pedido-criado` permanece verdadeira; o que muda é o isolamento entre pedidos e pagamentos, que passa a incluir uma integração síncrona explícita.
- **Provedor externo chamado por requisição direta.** Pagamentos chama um serviço `provedor-stub` no Compose, fora dos três contextos, que devolve `aprovado` ou `falhado` de forma determinística a partir do `token`. A resposta dessa chamada é o Resultado do provedor. Não existe evento do provedor sendo consumido de volta, não há credencial real e o stub não conhece Pedido, Produto ou regra de negócio.
- **Fronteira PCI.** A CDE é composta por pagamentos, seu Postgres, o `provedor-stub` e os segredos da cobrança. Catálogo, pedidos, website, simulador e os três tópicos do Kafka ficam fora dela: nenhum PAN, CVV ou dado de cartão entra em proto, evento, log ou SSE. O `token` é opaco, gerado fora de pedidos, e o `pedidoId` é a chave de idempotência. A topologia alvo exige mTLS nos dois saltos, segredos separados, rede segmentada e auditoria sem dado sensível; o laboratório usa uma rede Compose isolada e dados fictícios, e registra a ausência de certificados reais como limite didático, não como conformidade certificada.
- **Idempotência e falha.** Um mesmo `pedidoId` não gera duas cobranças: a repetição da validação devolve o Pagamento já registrado. Falha do stub não é convertida em aprovação. Falha do broker continua seguindo a compensação do [ADR-0016](./0016-contrato-do-webhook-e-resultado-de-pagamentos.md): o registro é removido antes da resposta `503`, para que a tentativa seguinte possa publicar.
- **Fatos de pagamento continuam, sem papel de decisão.** `pagamento-aprovado` e `pagamento-falhado` seguem em `dio.pagamentos.v1` em CloudEvents 1.0, com `pagamentoId`, `pedidoId` e `resultado`, sem `token`, valor ou dado de cartão. Eles servem para extensibilidade e auditoria; pedidos não os consome e o simulador continua lendo os três tópicos apenas para verificação.
- **Fim do webhook.** `POST /webhooks/pagamentos` e seus DTO, mapeador e caso de uso são removidos, porque não há mais chamada de provedor entrando no serviço. `GET /pagamentos/{id}` permanece como consulta de apoio ao laboratório, conforme o ADR-0016.
- **Resposta ao cliente por SSE.** `POST /pedidos` passa a devolver `202` com `Location`; `GET /pedidos/{id}/eventos` transmite `text/event-stream`, começa com o estado atual e emite as transições até um estado terminal. Aprovação leva `Validado → Concluído`; falha leva `Validado → Cancelado`. O [ADR-0010](./0010-contrato-rest-e-ciclo-de-vida-de-pedidos.md) deixa de valer nesses dois pontos.
- **Validação no catálogo inalterada.** O gRPC unário `pedidos → catálogo` do [ADR-0003](./0003-decisoes-tecnicas-de-pedidos.md) e do ADR-0012 continua como está. A projeção de Produtos em pedidos é uma decisão didática diferente, adiada para um ADR próprio, com autorização explícita.

_Contradiz o ADR-0004 (pagamentos isolado), o ADR-0016 e a especificação de produto de pagamentos (webhook como ponto de entrada), e o ADR-0010 (`201` imediato e `Concluído` sem rota), justamente porque a regra de negócio mudou. Não contradiz o ADR-0017 no ponto do consumidor de `pedido-criado`, nem o ADR-0012 na validação do Produto._

## Alternativas consideradas

- **Manter o webhook e apenas publicar o resultado:** não adotado porque o Pedido não teria uma decisão síncrona para responder ao cliente e porque a regra pedida foi remover código que não é mais usado.
- **Pagamentos consumir `pedido-criado`:** não adotado porque o instrumento de pagamento teria que viajar por um tópico broadcast, ampliando o escopo PCI para todos os assinantes e para o retention do broker.
- **O stub publicar o resultado e pagamentos consumir esse evento:** não adotado porque criaria uma segunda fronteira de confiança e exigiria autenticação e correlação de um evento externo, quando a resposta da chamada já é a fonte do resultado.
- **SSE direto de pagamentos:** não adotado porque o Ciclo de vida do pedido pertence a pedidos; o cliente deve receber o estado do Pedido, não um estado paralelo do Pagamento.
- **Fazer a projeção de Produtos no mesmo ADR:** não adotado porque são duas mudanças de fronteira distintas, cada uma com seus testes e sua retro.

## Consequências

Este ADR não cria código, contrato versionado, migração aplicada ou infraestrutura. A implementação acontece no esforço 08, com proto novo, serviço `provedor-stub`, caso de uso de autorização em pagamentos, porta gRPC e borda SSE em pedidos, remoção do webhook e atualização do simulador, da especificação de produto e da narrativa do site. O laboratório continua sem certificados reais, sem provedor de pagamento e sem promessa de conformidade com PCI DSS; o que ele demonstra é o desenho da fronteira e a disciplina de manter dado de cartão fora dos outros contextos.
