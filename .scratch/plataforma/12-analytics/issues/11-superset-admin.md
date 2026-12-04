# 11: Superset e acesso administrativo

**What to build:** subir Superset sobre Trino, com métricas e dashboard de funil/reconciliação; expor a UI apenas no profile administrativo `127.0.0.1`, simulando o acesso do time de operações por VPN/túnel.

**Blocked by:** 08, 09

**Status:** in-progress

- [x] Superset 6.1.0 com Postgres de metadados e Redis.
- [x] Conexão Trino e dataset das camadas gold.
- [x] Dashboard com funil, conversão e reconciliação.
- [x] Acesso somente em `127.0.0.1`, sem rota pública.
- [x] Credenciais e limites documentados.
- [x] A demo mostra uma decisão a partir do dashboard.

## Comments

- Serviços `superset-redis` (Redis 8), `superset-init` (migração, admin, bootstrap) e `superset` (gunicorn), no profile `bi`.
- Imagem `dio-superset:local` adiciona `psycopg2-binary`, `sqlalchemy-trino==0.5.0` e `trino==0.340.0` ao Superset 6.1.0.
- Metadados no banco `superset` do `analytics-postgres`; cache no Redis. Nenhuma porta de dados publicada.
- Bootstrap idempotente cria a conexão `Trino Lakehouse` (`trino://dbt@trino:8080/iceberg`), os datasets `gold.funil_pedidos` e `gold.reconciliacao_pagamentos`, dois charts de tabela e o dashboard **Live 02 — Funil e Reconciliação** (`slug=live-02-funil-reconciliacao`).
- Validação via API: `/api/v1/chart/data` retornou 5 produtos do funil (`prod-01`: 71/30/14) e a reconciliação `461/181/280/0`.
- Decisão demonstrada: produtos `proj-*` com alto volume e zero conclusão entram como prioridade de investigação; `prod-01` sustenta o funil.
- UI em `127.0.0.1:8088`, credenciais locais `admin` / `admin-lab`. O limite de RBAC/SSO é explícito no ADR-0025.
- Limites: Superset `1g`, Redis `256m`; o stack completo exige ~4 GB e pode precisar do Airflow parado durante a demo de BI.
