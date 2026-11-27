# 03: Especificação de produto — pagamentos

**What to build:** um aluno lê o que pagamentos precisa fazer pelo produto antes de ver qualquer escolha técnica. A especificação define o resultado do provedor como informação recebida, o webhook como ponto de entrada, os eventos que precisam ser publicados e o limite didático de escopo. Não há linguagem, banco ou framework neste ticket.

**Blocked by:** 02-curso 03 (ADR-0001 — papel dos componentes no SaaS)

**Status:** ready-for-agent

- [x] A especificação descreve a responsabilidade de negócio de pagamentos e o que fica fora dela
- [x] O resultado do provedor aparece como informação que o domínio precisa receber e reconhecer
- [x] O webhook do provedor aparece como ponto de entrada exigido pelo produto, sem definir tecnologia
- [x] Os eventos de pagamento aprovado e pagamento falhado aparecem como a forma de tornar o resultado visível ao resto da plataforma
- [x] A ausência de regras financeiras complexas aparece como limite didático de escopo
- [x] Nenhuma linguagem, banco, framework ou decisão técnica é registrada neste ticket
- [x] A especificação está publicada no site e com o build verificado

## Comments

- 2026-11-27: implementado no commit `8115e2e`. A especificação canônica está em `docs/product/pagamentos.md` e é publicada em `/especificacoes/pagamentos`. Revisão nos eixos Standards e Spec aplicada antes do commit; o verificador cobre contexto delimitado, responsabilidade e exclusões, resultado do provedor, webhook como ponto de entrada, os dois eventos publicados como contratos expostos, o limite didático de escopo e a ausência de decisão técnica. Canais, formatos e esquemas ficaram para o ADR-0004; nenhum código, contrato versionado, migração ou infraestrutura foi criado.
