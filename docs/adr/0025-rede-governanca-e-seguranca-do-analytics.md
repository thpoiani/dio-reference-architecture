---
title: ADR-0025 — Rede, governança e segurança do analytics
slug: /0025
status: accepted
hide_table_of_contents: true
---

O [ADR-0021](./0021-segmentacao-de-rede-e-zonas-de-confianca.md) definiu a segmentação da plataforma e o [ADR-0022](./0022-borda-de-entrada-dns-tls-e-controles-de-seguranca.md) a borda de entrada. A Live 02 adiciona um conjunto de serviços analíticos que precisa alcançar Kafka, MySQL e Neo4j sem abrir uma rota pública nem ampliar a CDE. Este ADR registra a evolução de rede, o acesso administrativo e os limites de governança e segurança do analytics. A decisão é `accepted` em 2026-12-02 para orientar a implementação da Live 02.

## Impacto e critérios

| Critério | Decisão deste ADR | Limite explícito |
| --- | --- | --- |
| Isolamento | Rede `dados-analytics` separada das redes de domínio e da CDE. | O Connect precisa de redes de fonte e de destino; é o único componente multi-homed. |
| Exposição | Nenhum serviço de dados publica porta no host. | UIs administrativas só em `127.0.0.1`, com profile desligado por padrão. |
| CDE | Analytics não acessa o PostgreSQL de pagamentos; pagamentos chegam por eventos. | O lake não recebe PAN/CVV nem dados da CDE. |
| Governança | PII sintética, classificação, masking, owner/domínio e retenção documentada. | Catálogo de negócio, RBAC e contratos são evolução. |
| Auditoria | Logs estruturados e evidência de queries/dbt/GX. | Sem SIEM dedicado nesta etapa. |
| Verificação | `verify-rede` fixa a nova rede e os fluxos; smoke tests provam o caminho. | O laboratório não é HA nem certificado PCI. |

## Decisões

- **Oitava rede, com plano administrativo dedicado.** A segmentação do ADR-0021 permanece a base. A Live 02 adiciona a rede `dados-analytics`, `internal: true`, para os serviços analíticos, e a rede `admin`, não-interna e sem rota na borda, apenas para publicar as UIs administrativas no loopback do host. Ela não substitui `interna`, `dados-catalogo`, `dados-pedidos`, `ponte-pagamentos` nem `cde`; são segmentos novos com propósito explícito.

  | Rede | Zona | Participantes | Propósito |
  | --- | --- | --- | --- |
  | `dados-analytics` | PRIVATE | `kafka-connect`, `object-storage` (alias `minio`), `polaris`, `analytics-postgres`, `trino`, `dbt`, `airflow`, `superset`, `redis`, `great-expectations`, `neo4j-snapshot` | Lakehouse, catálogo, consulta, orquestração, qualidade e BI. |
  | `admin` | ADMIN | `airflow`, `superset`, `data-docs` | Port-forward loopback das UIs; não participa da borda pública nem de workloads de domínio. |
  | `dados-pedidos` (existente) | PRIVATE | `pedidos`, `mysql`, `migracao-pedidos`, `kafka-connect` | O Connect lê o binlog do MySQL; nenhum outro serviço analítico entra. |
  | `dados-catalogo` (existente) | PRIVATE | `catalogo`, `neo4j`, `migracao-catalogo`, `seed`, `neo4j-snapshot` | O snapshot opcional lê o Neo4j; não há acesso analítico permanente. |
  | `interna` (existente) | PRIVATE | workloads, `kafka`, `kafka-connect` | O Connect consome/publica tópicos; Trino e demais não entram. |

- **Kafka Connect é o único componente multi-homed.** O worker do Connect participa de `interna` (Kafka), `dados-pedidos` (binlog MySQL) e `dados-analytics` (Polaris/object storage). Ele não participa de `ponte-pagamentos` nem de `cde`; não lê o PostgreSQL de pagamentos. O conector Debezium MySQL e o sink Iceberg rodam no mesmo worker para reduzir superfície, com configuração versionada.

- **Analytics não fala com o OLTP fora do CDC.** Trino, dbt, Airflow, Great Expectations e Superset não recebem `dados-pedidos`, `dados-catalogo`, `ponte-pagamentos` nem `cde`. O Trino não tem conectores para MySQL/Neo4j/Postgres operacionais no caminho principal; federação fica como profile isolado e é discutida como fundamento.

- **Nenhuma porta de dados no host.** Object storage (RustFS no laboratório; MinIO como referência), Polaris, Trino, Postgres de metadados e Redis não publicam portas. As UIs de Superset, Airflow e Data Docs ficam em profiles administrativos opcionais, publicadas apenas em `127.0.0.1` (`8088`, `8089`, `8090`) e anexadas à rede `admin` para o port-forward local. O acesso é o equivalente local a um time de operações entrando por VPN/túnel; não é rota pública.

- **CDE intacta.** O PostgreSQL de pagamentos continua apenas em `cde`; o único workload dual-homed da CDE é `pagamentos`. O lake recebe `pagamento-aprovado`/`pagamento-falhado` pelo Kafka, com `pagamentoId`, `pedidoId` e `resultado`. Nenhum PAN, CVV, token de cartão ou segredo da cobrança entra no analytics. O laboratório não é certificado PCI.

- **PII sintética e masking.** O laboratório adiciona campos sintéticos de cliente (e-mail/telefone) para demonstrar classificação, masking e least privilege. A camada `gold` expõe a versão mascarada; a `silver` mantém o dado classificado para auditoria. Nenhum dado real de pessoa entra no lake.

- **Catálogo técnico x catálogo de negócio.** Polaris é o catálogo técnico das tabelas Iceberg. Descoberta de negócio, glossário, ownership e busca ficam em uma tabela/YAML de metadados e no dbt docs; DataHub/OpenMetadata/Amundsen são comparação e profile opcional, não dependência do caminho principal.

- **RBAC, contratos e observabilidade são evolução.** O laboratório não implementa SSO/RBAC, data contracts formais nem observabilidade de dados dedicada. As UIs administrativas ficam sem autenticação forte, restritas a `127.0.0.1`; esse limite é explícito. OPA/Gatekeeper, Kyverno, SPIFFE/SPIRE, Falco, OpenLineage e DataHub entram como arquitetura futura.

- **Verificação.** `verify-rede.mjs` passa a exigir `dados-analytics` e `admin`, os participantes mínimos, a ausência de portas fora de Caddy/loopback administrativo e que somente Airflow, Superset e Data Docs entrem na rede `admin`. O smoke test prova: Connect lê MySQL, grava Iceberg no object storage via Polaris, Trino consulta, dbt roda, GX gera Data Docs e Superset consulta. Nenhuma verificação afirma conformidade PCI.

## Alternativas consideradas

- **Reutilizar `interna` para todos os serviços analíticos:** rejeitado porque daria a Trino, Superset e Airflow alcance amplo aos workloads de domínio e reduziria o valor didático da segmentação.
- **Publicar as UIs de analytics via Caddy/Kong:** rejeitado porque amplia a borda pública e mistura operação com produto; o profile loopback é mais controlado e ensina o padrão de acesso mediado.
- **Colocar o Connect na CDE para ler o Postgres de pagamentos:** rejeitado; expandiria a CDE e contradiz o ADR-0019/ADR-0024. Pagamentos entram por evento.
- **Adicionar Keycloak/OPA/Ranger agora:** rejeitado por custo e escopo; o laboratório documenta o limite e deixa a evolução.
- **DataHub/OpenMetadata no caminho principal:** rejeitado por memória e complexidade; entram como profile/comparação.
- **Console do object storage publicado:** rejeitado; o acesso é break-glass/loopback e o bucket não é público.

## Consequências

O Compose ganha a rede `dados-analytics` e um conjunto de serviços que precisam ser verificados. `verify-rede` e a documentação do ADR-0021 evoluem; o ADR-0021 continua sendo a base, e este ADR registra a extensão. O laboratório fica mais rico em governança e rede, mas também mais pesado; por isso os profiles `core`, `orchestration`, `bi` e `quality` são obrigatórios. O risco de UIs sem RBAC é aceito e documentado como limite local.
