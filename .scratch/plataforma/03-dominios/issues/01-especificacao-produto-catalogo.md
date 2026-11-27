# 01: Especificação de produto — catálogo

**What to build:** um aluno lê o que o catálogo precisa fazer pelo produto antes de ver qualquer escolha técnica. A especificação define a responsabilidade de negócio, os dados possuídos — produtos, categorias e produtos relacionados —, os contratos que o domínio deve expor e os eventos que precisa publicar. Não há linguagem, banco ou framework neste ticket.

**Blocked by:** 02-curso 03 (ADR-0001 — papel dos componentes no SaaS)

**Status:** ready-for-agent

- [x] A especificação descreve a responsabilidade de negócio do catálogo e o que fica fora dela
- [x] Produtos, categorias e produtos relacionados aparecem como informação possuída pelo domínio, com o que cada um representa para o produto
- [x] O contrato REST de consulta de produtos aparece como obrigação do domínio, sem definir tecnologia
- [x] O contrato gRPC de validação é descrito como serviço oferecido a pedidos, sem definir tecnologia
- [x] Os eventos de produto publicados no Kafka aparecem como comunicação assíncrona exigida pelo produto
- [x] Nenhuma linguagem, banco, framework ou decisão técnica é registrada neste ticket
- [x] A especificação está publicada no site e com o build verificado

## Comments

- 2026-11-27: implementado no commit `c0b52a9`. A especificação canônica está em `docs/product/catalogo.md` e é publicada em `/especificacoes/catalogo` por uma segunda instância de docs do Docusaurus. Revisão nos eixos Standards e Spec aplicada antes do commit; o verificador cobre contexto delimitado, responsabilidade e exclusões, produtos/categorias/relacionados, REST, gRPC para pedidos, eventos no Kafka como comunicação assíncrona e a ausência de decisão técnica. O ADR-0002 continua reservado para o ticket 04; nenhum código, contrato versionado, migração ou artefato de infraestrutura foi criado.
