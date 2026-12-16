# Analytics — operação do laboratório

Este diretório concentra a Live 02: CDC do MySQL, eventos do Kafka, snapshot
opcional do Neo4j, lakehouse Iceberg/RustFS/Polaris, Trino, dbt, Airflow,
Great Expectations e Superset.

## Runtime

O runtime principal é **Docker**. O Podman continua aceito como fallback, mas o caminho de log da Live 03 usa o driver `fluentd` do Docker. Se o CLI do Docker não estiver no `PATH`, adicione `~/.docker/bin` ou use `CONTAINER_CMD`.

## Profiles

| Profile | O que sobe | Quando usar |
| --- | --- | --- |
| `core` | Kafka, MySQL, Connect, RustFS, Polaris, Trino, dbt e one-shots | Ingestão e consulta |
| `orchestration` | Airflow 3.4 (standalone, LocalExecutor) | DAG `dbt build` → GX → Data Docs |
| `quality` | nginx com os Data Docs do GX | Inspeção das validações |
| `bi` | Superset + Redis | Dashboard de funil/reconciliação |
| `ui` | Kafka UI | Inspeção visual de tópicos, mensagens e conectores |

As UIs administrativas usam a rede `admin` e publicam **somente** em
`127.0.0.1`: Airflow em `8089`, Data Docs em `8090`, Superset em `8088` e
Kafka UI em `8092`. Nenhum serviço de dados publica porta no host.

## Subir o caminho principal

A Live 02 usa um stack único (`compose.live02.analytics.yaml`); bronze, silver
e gold são etapas do mesmo pipeline. Suba tudo antes da apresentação e deixe
os containers rodando:

```sh
docker compose -f compose.live02.analytics.yaml \
  --profile core --profile mensageria --profile ui up -d
docker compose -f compose.live02.analytics.yaml --profile core run --rm --no-deps dbt
npm run verify:analytics
```

Para rodar apenas uma camada do dbt sem reiniciar o stack:

```sh
docker compose -f compose.live02.analytics.yaml --profile core \
  run --rm --no-deps dbt build --select path:models/silver
docker compose -f compose.live02.analytics.yaml --profile core \
  run --rm --no-deps dbt build --select path:models/gold
```

O `dbt` é one-shot. O `verify:analytics` executa as consultas de
`platform/analytics/queries/` e valida volume, duplicidade, reconciliação,
funil e frescor.

### Demo narrada (API → MySQL → Kafka → CDC → lake)

```sh
COMPOSE_FILE=compose.live02.analytics.yaml npm run demo:dados
```

O script cria um pedido em `pedidos-mensageria`, mostra a resposta `202`, lê a
linha no MySQL, procura `pedido-criado` em `dio.pedidos.v1`, procura a mudança
em `cdc.pedidos.pedido`, espera o bronze e roda `dbt build` para conferir
silver/gold. Use `--no-dbt` para parar no CDC e `--edge` para testar a borda
pública (a borda usa a instância base, que não publica eventos). A execução de
referência está em `platform/analytics/evidencias/README.md`.

Para medir apenas a janela de frescor:

```sh
npm run prova:frescor
```

A execução de referência mediu **12s** do POST até o bronze e **4s** desde o
último commit. O `kafka-connect` usa `offset.flush.interval.ms=1000` e o sink
`iceberg.control.commit.interval-ms=5000` para caber na janela de 5–15s.

## Airflow e qualidade

```sh
docker compose -f compose.live02.analytics.yaml \
  --profile core --profile orchestration up -d airflow
```

- UI: `http://127.0.0.1:8089` (`admin` / `admin-lab`, apenas local).
- DAG: `dados_analytics_pipeline`, agenda horária e execução manual.
- A DAG nasce pausada. Para habilitar o agendamento:
  `docker exec <container-airflow> airflow dags unpause dados_analytics_pipeline`.
- Tasks: `dbt_build` → `gx_checkpoint` → `publish_data_docs`.

O `gx_checkpoint` executa quatro suites no Trino:

- `silver_pedido`: volume, `id` único/não nulo, `referencia` não nula e
  estados válidos;
- `gold_funil_pedidos`: produto único, volume e métricas não negativas;
- `gold_reconciliacao_pagamentos`: volume e zero pedidos concluídos sem
  pagamento;
- `bronze_snapshots_frescor`: último commit do Iceberg dentro da janela
  configurável (`GX_FRESHNESS_HOURS`, padrão 24h).

Se uma expectativa crítica falha, a task falha e a publicação não roda.
Os Data Docs são gravados em `s3://lakehouse/_quality/data_docs/` e servidos
em `http://127.0.0.1:8090` pelo profile `quality`.

```sh
docker compose -f compose.live02.analytics.yaml \
  --profile core --profile quality up -d data-docs
```

O GX usa um venv isolado (`/home/airflow/.gx-venv`) dentro da imagem do
Airflow; o dbt continua no ambiente principal. Os arquivos gerados ficam em
`platform/analytics/quality/gx/` (fora do Git).

## Superset

```sh
docker compose -f compose.live02.analytics.yaml \
  --profile core --profile bi up -d superset
```

- UI: `http://127.0.0.1:8088` (`admin` / `admin-lab`, apenas local).
- Conexão: `Trino Lakehouse`, URI `trino://dbt@trino:8080/iceberg`.
- Datasets: `gold.funil_pedidos` e `gold.reconciliacao_pagamentos`.
- Dashboard: **Live 02 — Funil e Reconciliação**, com tabela do funil por
  produto e tabela de cobertura de pagamento.

Decisão de exemplo: `prod-01` lidera volume (71 pedidos, 30 concluídos, 14
cancelados), enquanto produtos `proj-*` têm dezenas de pedidos e **zero
conclusões**. A leitura de operação é priorizar a investigação desses
produtos antes de aumentar investimento de aquisição; a reconciliação mostra
181 pedidos com pagamento e 280 sem pagamento, com zero concluídos sem
pagamento.

O Superset usa Postgres para metadados e Redis para cache; nenhum dos dois
publica porta. A UI sobe no profile `bi` e publica somente em loopback.

## Governança e PII

O catálogo leve fica em `platform/analytics/governance/catalogo.yaml` e
registra owner, domínio, classificação, retenção e descoberta por ativo.

- A `silver.pedido` contém `cliente_email` e `cliente_telefone` **sintéticos**,
  classificados como `PII-SINTETICA`.
- A `gold.pedido_mascarado` expõe apenas e-mail/telefone mascarados; a consulta
  `12-governanca-pii.sql` falha se houver vazamento do e-mail original.
- A `gold` de funil e reconciliação não carrega PII.
- Retenção é documentada por camada; não há expurgo automático no laboratório.
- RBAC/SSO, contratos formais e observabilidade de dados continuam como
  evolução explícita, conforme o ADR-0025.

## Comparação de ferramentas de qualidade

| Ferramenta | Força | Limite no laboratório |
| --- | --- | --- |
| Great Expectations | Suites explícitas, checkpoint, Data Docs e falha determinística | Mais configuração e memória que um check pontual |
| Soda Core | Checks declarativos em YAML e integração com contratos | Menos focado em catálogo visual de Data Docs |
| Elementary | Integra ao dbt, lineage e anomalias com pouco código | Depende do ecossistema dbt e não substitui um checkpoint externo |

O laboratório usa GX porque a demo precisa mostrar a expectativa, o resultado e
o Data Docs como artefato; Soda e Elementary ficam como alternativas
documentadas, não como dependências do caminho principal.

## Memória e concorrência

O laboratório cabe em um host de 4 GB, mas o stack completo é apertado:
Kafka, MySQL, Connect, Trino, Polaris, Airflow e Superset ao mesmo tempo
podem acionar o OOM killer. Limites atuais:

- Kafka: heap `512m`–`1g`.
- MySQL: `innodb-buffer-pool-size=128M` e performance schema desligado.
- Connect: heap `256m`–`768m`, limite de `2g`.
- Trino: heap `1024m`, limite de `2g`.
- Airflow: limite de `3g`; `paralelismo=4` e `max_active_tasks_per_dag=2`.

Se o host tiver menos de 6 GB, suba os profiles administrativos depois de
validar o caminho `core` e pare o Connect quando não estiver demonstrando CDC.

## Limites

- PII é sintética; o mascaramento é didático.
- Não há SSO/RBAC, contratos formais nem SIEM.
- Não há HA, backup ou certificação PCI.
- O pagamento aparece na silver como `pagamento_id`; a tabela de eventos de
  pagamento no lake é evolução.
- O snapshot do Neo4j é opcional e não faz parte do caminho principal.
