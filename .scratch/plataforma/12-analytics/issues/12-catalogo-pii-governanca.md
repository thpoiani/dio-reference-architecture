# 12: Catálogo, PII e governança

**What to build:** PII sintética com masking na silver/gold, catálogo leve com owner/domínio/classificação/retenção, documentação de descoberta e limites de RBAC/contratos/observabilidade.

**Blocked by:** 08

**Status:** in-progress

- [x] PII sintética na silver e versão mascarada na gold.
- [x] Catálogo leve versionado por ativo e domínio.
- [x] Documentação de descoberta, classificação e retenção.
- [x] Invariante automatizada de não vazamento de PII.
- [x] Limites de RBAC, contratos e observabilidade explícitos.

## Comments

- `silver.pedido` ganhou `cliente_email` e `cliente_telefone` sintéticos, derivados do `id` com `crc32(to_utf8(id))`. O dbt classifica os campos via `meta: classification: PII-SINTETICA`.
- `gold.pedido_mascarado` expõe `cliente_email_mascarado` (`cl***@example.test`) e `cliente_telefone_mascarado` (`+55 11 98****0485`).
- O catálogo `platform/analytics/governance/catalogo.yaml` descreve bronze, silver e gold, com owner, domínio, classificação, retenção e descoberta.
- `platform/analytics/queries/12-governanca-pii.sql` retornou `461/461/0` (linhas, mascarados, vazamentos); `verify:analytics` falha se o e-mail original aparecer na gold.
- O GX ganhou a suite `gold_pedido_mascarado` com regex de e-mail/telefone e proibição do prefixo `cliente-`; execução validada: 5 suites, 5 validações.
- Limites: sem RBAC/SSO, data contracts, SIEM, OpenLineage ou catálogo corporativo. A PII é sintética e o masking é didático; não há dado real de pessoa no lake.
