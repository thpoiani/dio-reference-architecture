# 06: ADR-0004 — decisões técnicas de pagamentos

**What to build:** um aluno lê como a necessidade de produto de pagamentos virou decisão técnica. O ADR justifica linguagem, webhook e eventos como resposta à especificação anterior, registra o limite didático de escopo e apresenta alternativas. Nenhum código é escrito neste ticket.

**Blocked by:** 03 (Especificação de produto — pagamentos)

**Status:** ready-for-agent

- [ ] O ADR referencia a especificação de produto de pagamentos como origem da decisão
- [ ] Python com FastAPI e o webhook simulado do provedor são justificados como resposta à necessidade de receber o resultado do provedor
- [ ] Os eventos de pagamento aprovado e pagamento falhado são registrados com suas decisões de implementação
- [ ] A ausência de regras financeiras complexas aparece como decisão de escopo didático
- [ ] As alternativas consideradas — linguagem diferente e integração real com provedor — aparecem com o motivo da não adoção
- [ ] O padrão de domínio adotado é registrado, sem biblioteca compartilhada com os outros domínios
- [ ] O ADR está numerado como 0004, publicado no site e com o build verificado
- [ ] Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado neste ticket
