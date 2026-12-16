# Evidências da Live 02

Este diretório guarda o roteiro e uma execução de referência da demo de dados.
A demo é reproduzível pelo script `scripts/demo-dados.sh` (`npm run demo:dados`)
e percorre o mesmo caminho que as consultas de verificação:

```text
API → MySQL → evento Kafka → CDC Kafka → Iceberg bronze → dbt → silver/gold
```

## Pré-requisitos

Para a demo com eventos, a instância que publica no Kafka precisa estar ativa.
Na Live 02 existe um **stack único** de dados e analytics, o
`compose.live02.analytics.yaml` (projeto `dio-live02`): MySQL/CDC, Kafka,
Connect, Iceberg/Polaris/Trino, dbt e seed sobem juntos e ficam rodando.
Bronze, silver e gold são etapas do mesmo pipeline, não composes separados.

```sh
# Sobe tudo (inclui o Kafka UI em http://127.0.0.1:8092)
docker compose -f compose.live02.analytics.yaml \
  --profile core --profile mensageria --profile ui up -d

# Roteiro ponta a ponta
COMPOSE_FILE=compose.live02.analytics.yaml npm run demo:dados
```

Os serviços `verificacao-*` ficam restritos ao profile `verificacao`, então
`--profile core --profile mensageria` não cria pedidos de teste concorrendo
com o seed/dbt. Para apresentar etapa por etapa sem subir/derrubar containers:

```sh
# Silver
docker compose -f compose.live02.analytics.yaml --profile core \
  run --rm --no-deps dbt build --select path:models/silver

# Gold
docker compose -f compose.live02.analytics.yaml --profile core \
  run --rm --no-deps dbt build --select path:models/gold
```

O Kafka UI mostra o cluster `dio-live02`, os tópicos `dio.pedidos.v1` e
`cdc.pedidos.pedido` e os conectores `debezium-mysql` e `iceberg-sink` em modo
somente leitura. O roteiro incremental (binlog → Connect → Iceberg) está na
página de Implementação do site.

O script usa `prod-01` por padrão. Ele aceita:

```sh
bash scripts/demo-dados.sh                 # pedidos-mensageria (eventos)
bash scripts/demo-dados.sh --edge          # borda Caddy/Kong (sem eventos)
bash scripts/demo-dados.sh --no-dbt        # para no CDC
bash scripts/demo-dados.sh --produto prod-01
```

## Subida limpa e prova incremental

Depois de `down -v` e `up --profile core`, o serviço `seed-pedidos` cria 30
pedidos determinísticos e o `dbt build` passa com 18 testes. A prova de frescor
é reproduzível com:

```sh
npm run prova:frescor
```

Execução de referência em 2026-12-04:

```text
Snapshot antes: 2026-12-04 16:12:00.191 UTC
POST: HTTP 202 · pedidoId=73c21e6f-8918-49c3-a8b9-7abdd6c562c0
Bronze: pedido encontrado em 12s
Snapshot depois: 2026-12-04 16:16:12.227 UTC
Frescor no momento da consulta: 4s desde o último commit
Dentro da janela near-real-time: 12s (alvo até 15s).
```

O tempo inclui POST → binlog → Debezium → Kafka → sink → snapshot Iceberg.
A chave para a janela foi reduzir o `offset.flush.interval.ms` do Connect para
1s e o `iceberg.control.commit.interval-ms` do sink para 5s. O `pedido` novo
entra no bronze; a silver só o vê no próximo `dbt`.

## O que cada passo prova

| Passo | Evidência |
| --- | --- |
| `POST /pedidos` | contrato `202 Accepted` + `Location` |
| `GET /pedidos/{id}` | leitura do mesmo pedido pela API |
| `SELECT` no MySQL | linha persistida no OLTP |
| evento `dio.pedidos.v1` | fato de domínio `pedido-criado` publicado |
| tópico `cdc.pedidos.pedido` | Debezium leu a mudança do binlog |
| `iceberg.bronze.pedido_cdc` | sink materializou a linha no lake |
| snapshot Iceberg | novo commit no catálogo |
| dbt build | 18 testes verdes e camadas reconstruídas |
| silver/gold | pedido único, PII mascarada e funil/reconciliação atualizados |

## Execução de referência (2026-12-03)

Saída resumida de uma execução real com volume acumulado. Os números variam a
cada pedido novo; para uma subida limpa, o `seed-pedidos` cria 30 pedidos e a
prova de frescor está na seção anterior.

```text
[01] Pré-requisitos
     MySQL: ...-mysql-1
     Kafka: ...-kafka-1
     Trino: ...-trino-1

[02] Baseline antes do novo pedido
     bronze.pedido_cdc: 925 linhas / 464 ids únicos
     silver.pedido: 464
     funil prod-01: 72
     reconciliação: 464
     último snapshot: 2026-12-03 22:51:57.777000 UTC

[03] Criando o pedido pela API
     HTTP 202 Accepted
     Location: /pedidos/d582c871-ccdb-4557-809d-279c96f2f446
     pedidoId: d582c871-ccdb-4557-809d-279c96f2f446
     {"id":"d582c871-ccdb-4557-809d-279c96f2f446","produtoId":"prod-01","estado":"Criado"}

[04] Conferindo o mesmo pedido na API
     HTTP 200 OK
     {"id":"d582c871-ccdb-4557-809d-279c96f2f446","produtoId":"prod-01","estado":"Criado"}

[05] Conferindo a linha no MySQL operacional
     | id                                   | referencia | estado  | pagamento_id | criado_em           |
     | d582c871-ccdb-4557-809d-279c96f2f446 | prod-01    | CREATED | NULL         | 2026-12-03 22:58:44 |

[06] Procurando o evento de domínio no Kafka (dio.pedidos.v1)
     {"type":"io.dio.pedidos.v1.pedido-criado","source":"/pedidos","time":"2026-12-03T22:58:44.237265874Z","data":{"fato":"pedido-criado","pedidoId":"d582c871-ccdb-4557-809d-279c96f2f446","produtoId":"prod-01","estado":"Criado"}}

[07] Procurando a mudança no tópico de CDC (cdc.pedidos.pedido)
     {"id":"d582c871-ccdb-4557-809d-279c96f2f446","referencia":"prod-01","estado":"CREATED","deleted":null}

[08] Aguardando o sink Iceberg materializar no bronze
     bronze: {"id":"d582c871-ccdb-4557-809d-279c96f2f446","referencia":"prod-01","estado":"CREATED","criado_em":"2026-12-03T22:58:44Z"}
     novo snapshot Iceberg: 2026-12-03 22:58:45.116000 UTC

[09] Reconstruindo silver/gold com dbt
     Completed successfully
     Done. PASS=18 WARN=0 ERROR=0 SKIP=0 NO-OP=0 REUSED=0 TOTAL=18

[10] Conferindo o pedido na silver
     silver: {"id":"d582c871-ccdb-4557-809d-279c96f2f446","referencia":"prod-01","estado":"CREATED","cliente_email":"cliente-d582c871@example.test","cliente_telefone":"+55 11 959589131"}

[11] Conferindo a PII mascarada na gold
     gold.pedido_mascarado: {"id":"d582c871-ccdb-4557-809d-279c96f2f446","cliente_email_mascarado":"cl***@example.test","cliente_telefone_mascarado":"+55 11 95****9131"}

[12] Fechando a conta: bronze, silver e gold
     bronze: 925 linhas → 926 linhas (464 → 465 ids únicos)
     silver: 464 → 465
     funil prod-01: 72 → 73
     reconciliação: 464 → 465
```

## Leitura importante: bronze bruto x ids únicos

O sink Iceberg é **append-only** e pode repetir uma mudança quando o Connect
reinicia e relê o tópico. Por isso o bronze pode ter mais linhas que pedidos
únicos. A `silver` deduplica por `id`, priorizando o estado mais avançado do
ciclo de vida, e o teste `unique_pedido_id` garante um registro por pedido.

Essa distinção é parte da aula:

- `bronze.pedido_cdc`: histórico bruto de mensagens CDC;
- `silver.pedido`: uma linha por pedido;
- `gold`: agregações de decisão.

## Limites

- A PII é sintética; o masking é didático.
- O pedido criado não é concluído nesta demo; o fluxo de pagamento completo
  fica no simulador e nos eventos de `dio.pagamentos.v1`.
- A borda pública atual aponta para a instância base, que não publica eventos;
  por isso a demo de eventos usa `pedidos-mensageria`.
- O tempo de commit do sink é de ~5s (control topic), mais o tempo de
  polling do script.
