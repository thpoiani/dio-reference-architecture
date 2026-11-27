# 01: Especificação de produto — catálogo

**What to build:** um aluno lê o que o catálogo precisa fazer pelo produto antes de ver qualquer escolha técnica. A especificação define a responsabilidade de negócio, os dados possuídos — produtos, categorias e produtos relacionados —, os contratos que o domínio deve expor e os eventos que precisa publicar. Não há linguagem, banco ou framework neste ticket.

**Blocked by:** 02-curso 03 (ADR-0001 — papel dos componentes no SaaS)

**Status:** ready-for-agent

- [ ] A especificação descreve a responsabilidade de negócio do catálogo e o que fica fora dela
- [ ] Produtos, categorias e produtos relacionados aparecem como informação possuída pelo domínio, com o que cada um representa para o produto
- [ ] O contrato REST de consulta de produtos aparece como obrigação do domínio, sem definir tecnologia
- [ ] O contrato gRPC de validação é descrito como serviço oferecido a pedidos, sem definir tecnologia
- [ ] Os eventos de produto publicados no Kafka aparecem como comunicação assíncrona exigida pelo produto
- [ ] Nenhuma linguagem, banco, framework ou decisão técnica é registrada neste ticket
- [ ] A especificação está publicada no site e com o build verificado
