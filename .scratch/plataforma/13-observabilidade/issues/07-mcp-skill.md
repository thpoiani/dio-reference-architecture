# 07: OpenObserve MCP + skill

**What to build:** conectar o MCP nativo do OpenObserve e documentar o fluxo de
troubleshooting/ITSM com guardrails.

**Status:** done

- [x] Endpoint `http://127.0.0.1:8091/api/default/mcp` validado.
- [x] Tools `SearchSQL`, `GetLatestTraces`, `StreamList`, `StreamSchema`.
- [x] Skill `.agents/skills/openobserve-troubleshooting/SKILL.md`.
- [x] Fluxo detect → triage → correlate → mitigate → learn.
- [x] Guardrails: leitura por padrão, confirmação humana, citação de evidência.

## Limite

Sem RBAC fino no OSS; a credencial do laboratório é administrativa.
