---
title: ADR-0027 — Modelo operacional de SRE no laboratório
slug: /0027
status: accepted
hide_table_of_contents: true
---

O [ADR-0026](./0026-observabilidade-opentelemetry-openobserve.md) definiu a observabilidade técnica. Este ADR registra
como o laboratório ensina e pratica o **processo** de confiabilidade: SLO,
error budget, incidentes, on-call, postmortem, DORA e ITSM. A decisão é
`accepted` em 2026-12-04 e deliberadamente separa o que é implementado do que é
discutido.

## Impacto e critérios

| Critério | Decisão deste ADR | Limite explícito |
| --- | --- | --- |
| SLO | conceito e exemplos, sem meta implementada | não há histórico para prometer SLO |
| Error budget | discutido com fórmula e burn rate | não bloqueia deploy |
| Incidentes | matriz de severidade e papéis | não há plantão 24×7 |
| On-call | rotação, escalonamento e runbook documentados | não há pager real |
| Postmortem | estrutura sem culpa e ações verificáveis | casos públicos são estudo, não simulação |
| DORA | métricas e precursores no laboratório | não há pipeline de produção |
| ITSM | incident/problem/change/request e CMDB mínima | sem Jira/ServiceNow integrados |
| Agentes | MCP do OpenObserve + skill com guardrails | decisão e mudança continuam humanas |
| Notificação | destino de laboratório | não é pager de produção |

## Decisões

- **SRE entra como segunda seção, depois da prática.** A seção de
  observabilidade mostra o trace, o log e o dashboard. A seção de SRE mostra o
  que fazer com eles. Separar evita que o aluno confunda ferramenta com
  processo.

- **SLO é discussão, não implementação.** O laboratório não tem histórico,
  contrato nem cliente real. Implementar um SLO agora seria inventar um número.
  A página define SLI, SLO, SLA, error budget e burn rate, e mostra o que seria
  necessário para adotar.

- **Incidentes e on-call são simulação conceitual.** A matriz de severidade,
  os papéis (IC, operations, communications, scribe) e a cadência de
  comunicação são documentados. O laboratório não tem pager, rotação ou
  plantão; a falha controlada de pagamentos é um exercício, não um incidente
  real.

- **Postmortem sem culpa com casos públicos.** O material usa os postmortems de
  Cloudflare (18/11/2025 e 05/12/2025) e Vercel/AWS (20/10/2025) para ensinar
  mecanismo, detecção, mitigação e prevenção. Os casos são estudo; não são
  simulações do laboratório.

- **DORA como conversa, não ranking.** As quatro métricas são apresentadas com
  precursores que o laboratório consegue medir (tempo de subida, verificação,
  recuperação). O ADR rejeita usar DORA para avaliar indivíduos.

- **ITSM e agentes com guardrails.** O fluxo incident → problem → change →
  request e uma CMDB mínima são documentados. O MCP do OpenObserve pode
  consultar dados e rascunhar timeline/ticket, mas não executa mudança sem
  confirmação humana. Credencial dedicada, mascaramento, citação de evidência e
  limite de tentativas são pré-requisitos.

- **Observabilidade é pré-requisito, não consequência.** O runbook e o
  postmortem dependem de trace, log e dashboard. Sem o ADR-0026, a seção SRE
  seria apenas teoria.

## Alternativas consideradas

- **Implementar SLO e error budget como alerta:** rejeitado porque o laboratório
  não tem histórico nem consequência; seria um número sem significado.
- **Simular plantão com pager real:** rejeitado por custo e por prometer uma
  operação 24×7 que o laboratório não sustenta.
- **Usar apenas teoria, sem casos públicos:** rejeitado porque os postmortems
  reais dão concretude a mecanismo, detecção e prevenção.
- **Integrar Jira/ServiceNow:** rejeitado por peso e por desviar do foco; o
  desenho do fluxo e os guardrails bastam para a aula.
- **Deixar o agente executar mitigação:** rejeitado; o risco de ação
  destrutiva e de alucinação exige human-in-the-loop.

## Consequências

O site ganha uma seção SRE com 6 páginas e este ADR. O laboratório não promete
SLA, plantão ou SLO; ele ensina o raciocínio e deixa o caminho de evolução
explícito. O risco de o aluno confundir "dashboard" com "SRE" é tratado pela
separação das seções e pela matriz de limites. A operação assistida por agentes
fica documentada com guardrails, sem transferir decisão para o modelo.
