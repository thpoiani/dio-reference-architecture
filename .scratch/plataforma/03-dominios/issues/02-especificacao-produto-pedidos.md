# 02: Especificação de produto — pedidos

**What to build:** um aluno lê o que pedidos precisa fazer pelo produto antes de ver qualquer escolha técnica. A especificação define o ciclo de vida do pedido como informação possuída, os contratos de criação e consulta, a necessidade de validação no catálogo e o evento que o domínio publica. Não há linguagem, banco ou framework neste ticket.

**Blocked by:** 02-curso 03 (ADR-0001 — papel dos componentes no SaaS)

**Status:** ready-for-agent

- [ ] A especificação descreve a responsabilidade de negócio de pedidos e o que fica fora dela
- [ ] O ciclo de vida do pedido aparece como informação possuída pelo domínio, com os estados que o produto precisa reconhecer
- [ ] Os contratos REST de criação e consulta aparecem como obrigações do domínio, sem definir tecnologia
- [ ] A validação no catálogo aparece como necessidade síncrona do produto, com a ressalva de que os contextos são distintos
- [ ] O evento de pedido criado publicado no Kafka aparece como comunicação assíncrona exigida pelo produto
- [ ] Nenhuma linguagem, banco, framework ou decisão técnica é registrada neste ticket
- [ ] A especificação está publicada no site e com o build verificado
