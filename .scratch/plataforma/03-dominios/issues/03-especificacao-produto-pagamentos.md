# 03: Especificação de produto — pagamentos

**What to build:** um aluno lê o que pagamentos precisa fazer pelo produto antes de ver qualquer escolha técnica. A especificação define o resultado do provedor como informação recebida, o webhook como ponto de entrada, os eventos que precisam ser publicados e o limite didático de escopo. Não há linguagem, banco ou framework neste ticket.

**Blocked by:** 02-curso 03 (ADR-0001 — papel dos componentes no SaaS)

**Status:** ready-for-agent

- [ ] A especificação descreve a responsabilidade de negócio de pagamentos e o que fica fora dela
- [ ] O resultado do provedor aparece como informação que o domínio precisa receber e reconhecer
- [ ] O webhook do provedor aparece como ponto de entrada exigido pelo produto, sem definir tecnologia
- [ ] Os eventos de pagamento aprovado e pagamento falhado aparecem como a forma de tornar o resultado visível ao resto da plataforma
- [ ] A ausência de regras financeiras complexas aparece como limite didático de escopo
- [ ] Nenhuma linguagem, banco, framework ou decisão técnica é registrada neste ticket
- [ ] A especificação está publicada no site e com o build verificado
