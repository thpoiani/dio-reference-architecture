# 06: ADR-0004 — decisões técnicas de pagamentos

**What to build:** um aluno lê como a necessidade de produto de pagamentos virou decisão técnica. O ADR justifica linguagem, webhook e eventos como resposta à especificação anterior, registra o limite didático de escopo e apresenta alternativas. Nenhum código é escrito neste ticket.

**Blocked by:** 03 (Especificação de produto — pagamentos)

**Status:** ready-for-agent

- [x] O ADR referencia a especificação de produto de pagamentos como origem da decisão
- [x] Python com FastAPI e o webhook simulado do provedor são justificados como resposta à necessidade de receber o resultado do provedor
- [x] Os eventos de pagamento aprovado e pagamento falhado são registrados com suas decisões de implementação
- [x] A ausência de regras financeiras complexas aparece como decisão de escopo didático
- [x] As alternativas consideradas — linguagem diferente e integração real com provedor — aparecem com o motivo da não adoção
- [x] O padrão de domínio adotado é registrado, sem biblioteca compartilhada com os outros domínios
- [x] O ADR está numerado como 0004, publicado no site e com o build verificado
- [x] Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado neste ticket

## Comments

- 2026-11-27: implementado no commit `a4d8e86`. O ADR canônico está em `docs/adr/0004-decisoes-tecnicas-de-pagamentos.md`, publicado em `/adr/0004` e linkado a partir da especificação de produto de pagamentos. Revisão nos eixos Standards e Spec aplicada antes do commit; o verificador cobre a origem no produto, Python/FastAPI e webhook simulado com justificativa ligada à necessidade de receber o resultado, eventos aprovado/falhado no Kafka em JSON, limite didático de escopo, alternativas com motivos, DDD tático sem biblioteca compartilhada e guarda contra decisões de outros domínios. Nenhum código, contrato versionado, migração aplicada ou infraestrutura foi criado.
