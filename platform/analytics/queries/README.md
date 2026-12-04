# Consultas de verificação e cenário real

Estas consultas rodam **somente no Trino/Iceberg**. Elas não consultam MySQL, Neo4j ou PostgreSQL operacionais; o objetivo é provar que o lakehouse foi populado e responder perguntas de negócio a partir das camadas analíticas.

## Pré-requisitos

```sh
podman compose --profile core up -d
podman compose --profile core run --rm --no-deps dbt
npm run verify:analytics
```

O `verify:analytics` executa todos os arquivos `.sql`, imprime o resultado e falha se alguma invariante quebrar:

- a `silver` tem um registro por `id` distinto do `bronze` (o bronze pode repetir linhas em replay);
- não há `id` duplicado nem chave nula na `silver`, e todo `id` do bronze aparece nela;
- `com_pagamento + sem_pagamento` fecha o total da reconciliação;
- a soma do funil fecha o volume da `silver`;
- existe pelo menos uma snapshot Iceberg no `bronze`.

Para rodar uma consulta isolada:

```sh
podman exec -i dio-reference-architecture-trino-1 \
  trino --output-format ALIGNED \
  --execute "$(cat platform/analytics/queries/03-funil-por-produto.sql)"
```

## Modelo consultado

| Camada | Tabela | Papel |
| --- | --- | --- |
| `bronze` | `pedido_cdc` | CDC bruto do MySQL, escrito pelo Iceberg sink (append-only; pode repetir em replay). |
| `silver` | `pedido` | Pedido conformado e deduplicado por `id`, com `referencia`, `estado`, `criado_em` e `pagamento_id`. |
| `gold` | `funil_pedidos` | Agregação por produto: pedidos, criados, concluídos, cancelados. |
| `gold` | `reconciliacao_pagamentos` | Cobertura de pagamento e pedidos concluídos sem pagamento. |

`referencia` é o `produtoId` do pedido no laboratório. `criado_em` é o timestamp de criação do pedido; a bronze não materializa `__deleted` no snapshot atual, então não há filtro de exclusão nesta versão.

## Consultas

| Arquivo | Pergunta | O que prova |
| --- | --- | --- |
| `01-volume-e-camadas.sql` | Quantos registros/ids existem em cada camada? | O pipeline chegou ao lake e o dbt deduplicou o CDC. |
| `02-qualidade-cdc.sql` | Há duplicidade ou chave nula? | A silver tem um registro por id e cobre todos os ids do bronze. |
| `03-funil-por-produto.sql` | Quais produtos têm mais pedidos e como convertem? | O funil de compra por produto. |
| `04-reconciliacao-pagamentos.sql` | Quantos pedidos têm pagamento? | A cobertura de pagamento e a reconciliação. |
| `05-produtos-alto-volume-baixa-conversao.sql` | Onde há volume sem conversão? | Lista de priorização para produto/operação. |
| `06-volume-por-dia.sql` | Como o volume evolui por dia? | Série temporal para capacidade e operação. |
| `07-snapshots-iceberg.sql` | Quando o lake recebeu commits? | Frescor e histórico de snapshots. |
| `08-pedidos-sem-pagamento.sql` | Quais pedidos não têm pagamento? | Lista operacional para reconciliação. |
| `09-consistencia-funil.sql` | A soma do funil fecha a silver? | Consistência entre camadas. |
| `10-frescor-snapshot.sql` | Quando foi o último commit? | Frescor do lake e segundos desde o commit. |
| `11-pii-mascarada.sql` | Como a PII classificada vira versão mascarada? | Contraste silver/gold dos campos sintéticos de cliente. |
| `12-governanca-pii.sql` | A gold vaza o e-mail original? | Invariante de masking: zero vazamentos. |

## Leitura do cenário atual

- `bronze`: linhas brutas do CDC, que podem se repetir em replay; **461 ids únicos**.
- `silver`: **461 pedidos**, um por `id`.
- `gold.funil_pedidos`: **32 produtos**; `prod-01` lidera com 71 pedidos e 30 concluídos.
- Produtos sintéticos (`proj-*`) têm volume alto e **0 concluídos**, um bom exemplo de oportunidade de análise.
- `gold.reconciliacao_pagamentos`: **181 com pagamento** e **280 sem pagamento**; cobertura de **39,3%**.
- Nenhum pedido concluído ficou sem pagamento no snapshot atual.

## Limites explícitos

- O laboratório não tem PII real; os identificadores são sintéticos.
- O pagamento é representado por `pagamento_id` na silver; os eventos `dio.pagamentos.v1` ainda não têm uma tabela própria no lake.
- Não há hard delete materializado; a estratégia de soft delete está no ADR-0024.
- As consultas são didáticas e não substituem métricas certificadas de produção.
