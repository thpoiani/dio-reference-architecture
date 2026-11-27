# 02: Especificação de produto — pedidos

**What to build:** um aluno lê o que pedidos precisa fazer pelo produto antes de ver qualquer escolha técnica. A especificação define o ciclo de vida do pedido como informação possuída, os contratos de criação e consulta, a necessidade de validação no catálogo e o evento que o domínio publica. Não há linguagem, banco ou framework neste ticket.

**Blocked by:** 02-curso 03 (ADR-0001 — papel dos componentes no SaaS)

**Status:** ready-for-agent

- [x] A especificação descreve a responsabilidade de negócio de pedidos e o que fica fora dela
- [x] O ciclo de vida do pedido aparece como informação possuída pelo domínio, com os estados que o produto precisa reconhecer
- [x] Os contratos REST de criação e consulta aparecem como obrigações do domínio, sem definir tecnologia
- [x] A validação no catálogo aparece como necessidade síncrona do produto, com a ressalva de que os contextos são distintos
- [x] O evento de pedido criado publicado no Kafka aparece como comunicação assíncrona exigida pelo produto
- [x] Nenhuma linguagem, banco, framework ou decisão técnica é registrada neste ticket
- [x] A especificação está publicada no site e com o build verificado

## Comments

- 2026-11-27: implementado no commit `5f2a925`. A especificação canônica está em `docs/product/pedidos.md` e é publicada em `/especificacoes/pedidos`. Revisão nos eixos Standards e Spec aplicada antes do commit; o verificador cobre contexto delimitado, responsabilidade e exclusões, ciclo de vida com os quatro estados nomeados, contratos REST de criação e consulta, validação síncrona entre contextos distintos, evento de pedido criado no Kafka e a ausência de decisão técnica. O protocolo da validação ficou deliberadamente sem nome: ele pertence ao ADR-0003. Nenhum código, contrato versionado, migração ou infraestrutura foi criado.
