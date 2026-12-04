# 04: ADR-0025 — rede/governança/segurança do analytics

**What to build:** registrar a evolução de rede para o analytics: rede `dados-analytics`, fluxos permitidos, ausência de portas de dados no host, acesso administrativo em `127.0.0.1`, PII sintética/masking, catálogo de negócio como discussão e limites de RBAC/contratos/observabilidade.

**Blocked by:** None (can start immediately)

**Status:** in-progress

- [x] ADR-0025 criado em `docs/adr/` com status `accepted`.
- [x] Define a rede `dados-analytics` e os participantes.
- [x] Atualiza a política de fluxos do ADR-0021 sem contradizê-lo.
- [x] Registra que nenhum serviço de dados publica porta no host.
- [x] Registra o profile administrativo `127.0.0.1` para Superset/Airflow/Data Docs.
- [x] Registra PII sintética, masking e limites de governança.
- [x] Registra que RBAC/contratos/observabilidade ficam conceituais.
- [x] Atualiza o índice de ADRs no site.
- [x] `npm test` na raiz continua verde.

## Comments

- 2026-12-02: `docs/adr/0025-rede-governanca-e-seguranca-do-analytics.md` escrito e indexado em `fundamentos/adrs`. Build e `npm test` verdes. Commit pendente.
