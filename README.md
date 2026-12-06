# Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial

Plataforma de referência de uma série sobre Arquitetura Evolutiva, System Design, Arquitetura de Referência, Observabilidade e SRE.

## O que é isto

Em vez de entregar um sistema pronto e esconder o caminho até ele, a plataforma é construída em público, uma decisão por vez. Cada virada vira um registro que pode ser lido, discutido e comparado com a versão anterior. O material completo fica em um único site.

O estado atual e a ordem dos esforços ficam no [mapa da plataforma](.scratch/plataforma/map.md).

## Estado atual

Cada esforço mantém sua `spec.md`, seus tickets em `issues/` e, quando fechado, uma retrospectiva final. O mapa da plataforma é a fonte única da ordem das fatias e do que já pode ser observado em cada serviço; as páginas do site descrevem o estado implementado de catálogo, pedidos e pagamentos. A Live 1 abre a discussão de networking: o [ADR-0021](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0021-segmentacao-de-rede-e-zonas-de-confianca.md) registra a segmentação em 3 zonas e 5 redes internas, CDE isolada, bancos por dono, break-glass sem porta publicada e egress por princípio. A borda de entrada é definida pelo [ADR-0022](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0022-borda-de-entrada-dns-tls-e-controles-de-seguranca.md): Caddy + Coraza/CRS + Kong, com apenas a borda publicando portas. A Live 2 adiciona o caminho analítico: os [ADR-0023](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0023-arquitetura-analitica-e-lakehouse.md), [ADR-0024](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0024-ingestao-cdc-e-eventos.md) e [ADR-0025](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0025-rede-governanca-e-seguranca-do-analytics.md) definem lakehouse com Iceberg/Polaris/Trino/dbt, CDC do MySQL e a rede `dados-analytics`, com Airflow, Great Expectations e Superset em profiles administrativos. A Live 3 fecha a trilha com os [ADR-0026](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0026-observabilidade-opentelemetry-openobserve.md) e [ADR-0027](https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0027-modelo-operacional-sre.md): OpenTelemetry, OpenObserve, SLO, runbooks, incidentes e postmortems.

## Encontros

Datas previstas no artefato de referência, ainda a confirmar:

| Encontro | Data | Tema |
| --- | --- | --- |
| Apresentação | 07/12 | Visão geral da plataforma |
| Live 1 | 08/12, às 19h | Rede e borda |
| Live 2 | 14/12, às 19h | Dados em tempo real |
| Live 3 | 16/12, às 19h | Observabilidade e agente de IA |

## Rodando o site localmente

```bash
cd website
npm ci
npm start
```

O site usa a porta `3001`, para não disputar a porta `3000` com o catálogo do laboratório. O mesmo vale para `npm run serve`.

Use Node.js 26, Java 21 e Python 3.14, as mesmas versões fixadas nos workflows de CI e nos runtimes distroless das imagens (ADR-0007).

Para verificar o build exatamente como será conferido depois:

```bash
npm run build
npm test
```

## Verificação automatizada

Na raiz do repositório, um único comando confere as convenções de layout e roda os testes de catálogo, pedidos, pagamentos e do site:

```bash
npm test
```

Há sete workflows de CI: `site.yml`, `catalogo.yml`, `pedidos.yml`, `pagamentos.yml`, `rede.yml`, `simulador.yml` e `publicar-imagens.yml`. Os workflows de serviço usam apenas permissão de leitura e não publicam nada. O `site.yml` builda e verifica o site em qualquer push e pull request; apenas na `main` ele publica no GitHub Pages. O `publicar-imagens.yml` publica as imagens do laboratório no GHCR a partir da `main`. O workflow do site também dispara quando ADRs, especificações de produto ou glossário mudam, porque esses arquivos entram no build do Docusaurus.

### Gotchas locais

- `npm test` usa `python3.14`. Em máquinas com mais de uma versão de Python, coloque o ambiente de pagamentos primeiro no `PATH`: `PATH=services/pagamentos/.venv/bin:$PATH npm test`.
- Evite `--force-recreate` na pilha inteira: em uma execução o Kafka saiu com status `137`. Use `up --build -d` sem essa opção.

## Rodando o laboratório

Docker é o runtime principal do laboratório (Docker Desktop + Docker Compose 2.20.3+). Podman continua como fallback para ambientes antigos.

```bash
docker compose up --build -d
docker compose ps
```

### Rodando sem buildar

As imagens do caminho principal e dos profiles `mensageria`, `simulacao` e `verificacao` são publicadas no GitHub Container Registry a cada push na `main`:

```bash
docker compose -f compose.yaml -f compose.publicado.yaml pull
docker compose -f compose.yaml -f compose.publicado.yaml up -d --no-build
```

Para usar as imagens de uma tag específica:

```bash
DIO_IMAGE_TAG=v0.4.0-live03.observability \
  docker compose -f compose.yaml -f compose.publicado.yaml pull
DIO_IMAGE_TAG=v0.4.0-live03.observability \
  docker compose -f compose.yaml -f compose.publicado.yaml up -d --no-build
```

Acrescente `--profile` do mesmo jeito que no caminho local, por exemplo `--profile simulacao`. Os profiles de analytics (`core`, `orchestration`, `quality` e `bi`) continuam construindo localmente, porque o Kafka Connect depende do runtime do Iceberg gerado no host. As imagens ficam em `ghcr.io/thpoiani/dio-reference-architecture/<serviço>`.

Com ADR-0021/0022, **apenas a borda Caddy publica portas** (`8080`, `127.0.0.1:8081`). Kong fica interno; workloads, bancos, broker e provedor não publicam portas no host.

```bash
curl -i http://localhost:8080/healthz
curl -i http://localhost:8080/produtos
curl -i http://localhost:8080/pedidos
```

Acesso a dados é break-glass, via `docker compose exec`, nunca porta publicada:

```bash
docker compose exec postgres psql -U pagamentos -d pagamentos
docker compose exec mysql mysql -u pedidos -ppedidos-lab pedidos
docker compose exec neo4j cypher-shell -u neo4j -p neo4j-lab
```

Verificação estática de rede/borda e smoke runtime (com a stack ativa):

```bash
npm run verify:rede
npm run verify:rede:runtime  # requer stack ativa; sondas positivas/negativas de isolamento
npm run verify:borda
npm run verify:borda:rate  # inclui 429 + Retry-After
```

A imagem do Kong está fixada em `3.9.5`. O Caddy é buildado localmente com `coraza-caddy/v2` e OWASP CRS `4.10.0` porque `ghcr.io/corazawaf/coraza-caddy` respondeu `403 Forbidden` neste ambiente; WAF inicia em `DetectionOnly`.

## Dados e analytics (Live 2)

O caminho analítico usa os mesmos Kafka e MySQL, mas grava em um lakehouse Iceberg no RustFS e consulta pelo Trino. Nenhum serviço de dados publica porta no host; as UIs administrativas ficam em loopback.

```bash
docker compose --profile core up -d
docker compose --profile core run --rm --no-deps dbt
npm run verify:analytics

# opcional: orquestração, qualidade e BI
docker compose --profile core --profile orchestration up -d airflow   # 127.0.0.1:8089
docker compose --profile core --profile quality up -d data-docs       # 127.0.0.1:8090
docker compose --profile core --profile bi up -d superset             # 127.0.0.1:8088
```

O dbt constrói `silver` e `gold`; o GX valida 5 suites; o Superset mostra funil e reconciliação. Os detalhes operacionais, credenciais locais e limites de memória estão em [`platform/analytics/README.md`](platform/analytics/README.md).

Para a demo de sala, com evidência passo a passo:

```bash
docker compose --profile core --profile mensageria up -d
npm run demo:dados
```

O script mostra a resposta `202`, a linha no MySQL, o evento `pedido-criado`, a mudança CDC, o bronze e a passagem por dbt/silver/gold. A execução de referência e os limites estão em [`platform/analytics/evidencias/README.md`](platform/analytics/evidencias/README.md).

Para medir a janela near-real-time:

```bash
npm run prova:frescor
```

A referência mediu 12s do POST até o bronze e 4s desde o último commit.

## Observabilidade (Live 03)

O runtime principal é Docker. O caminho de observabilidade sobe apps/borda com
o log driver `fluentd`, Fluent Bit, OTel Collector e OpenObserve:

```bash
npm run up:observability
npm run verify:observability
```

O OpenObserve fica em `http://127.0.0.1:8091`; o detalhamento, portas,
credenciais, instrumentação, dashboards e alertas estão em
[`platform/observability/README.md`](platform/observability/README.md).

O caminho completo de um checkout atravessa Caddy → Kong → pedidos →
pagamentos → PostgreSQL → provedor no mesmo trace. Para a jornada com projeção
de produtos, suba `backfill-produtos` e `pedidos-projecao` com o profile
`mensageria` antes de validar. A seção SRE do site fica em
`website/docs/curso/sre/`.

## Eventos de produto no Kafka

O Kafka e a verificação dos eventos ficam atrás do profile `mensageria`, para que o caminho básico continue com apenas Neo4j e catálogo:

```bash
docker compose --profile mensageria up --build -d
docker compose --profile mensageria wait verificacao-eventos
docker compose --profile mensageria logs verificacao-eventos
```

O catálogo aceita uma operação didática de escrita para provocar os fatos, sem exigir outro serviço:

```bash
curl -X POST http://localhost:3000/produtos -H 'content-type: application/json' \
  -d '{"id":"prod-04","nome":"Caderno didático","disponivel":true,"categoria":{"id":"cat-papelaria","nome":"Papelaria"}}'
curl -X PATCH http://localhost:3000/produtos/prod-04 -H 'content-type: application/json' \
  -d '{"disponivel":false}'
curl -X PUT http://localhost:3000/produtos/prod-04/relacionados/prod-01
```

O verificador one-shot usa um id único por execução, provoca essas três mudanças e lê o tópico `dio.catalogo.produto.v1`, confirmando os eventos `io.dio.catalogo.produto.v1.criado`, `io.dio.catalogo.produto.v1.atualizado` e `io.dio.catalogo.produto.v1.relacionamento-alterado` como CloudEvents 1.0 structured. Cada envelope leva `specversion`, `type`, `source`, `id`, `time`, `datacontenttype` e `data` com os identificadores envolvidos e o fato ocorrido, construídos a partir da própria operação, sem consulta prévia ao catálogo. Avro e registro de schemas continuam fora desta etapa. Repetir manualmente o `POST` com um id já existente responde `409`, e um `PATCH` sem `nome` nem `disponivel` responde `400`: nenhum dos dois anuncia fato que não ocorreu.

Para descartar volume e containers e recomeçar do zero: `docker compose --profile verificacao --profile mensageria down -v`.

## Simulador da jornada

Um serviço one-shot exercita catálogo, pedidos e pagamentos em sequência e correlaciona os três fatos no Kafka. Ele usa apenas bordas REST e tópicos publicados, não publica portas e não altera contratos nem fronteiras:

```bash
docker compose --profile simulacao up --build -d
docker compose --profile simulacao wait simulador
docker compose --profile simulacao logs simulador
```

O profile `simulacao` também habilita as instâncias de pedidos e pagamentos que publicam fatos e o broker, para que um único comando baste. As demais instâncias de verificação continuam atrás dos profiles `verificacao` e `mensageria`. Para repetir a jornada, rode o primeiro comando outra vez; novos identificadores evitam dependência de volumes limpos. A jornada está descrita em `website/docs/curso/arquitetura-inicial/jornada-simulada.mdx` e o rastro SDD em `.scratch/plataforma/07-simulador/`.

## Estrutura

- `website/` — site Docusaurus com o conteúdo do curso, especificações de produto e glossário.
- `website/docs/curso/` — conteúdo narrativo do curso: plataforma, fundamentos, arquitetura inicial, networking, edge, analytics, observabilidade e SRE.
- `compose.yaml` — ponto de entrada do laboratório; inclui as composições de plataforma e de serviço.
- `platform/` — Neo4j, migração, seed e verificação one-shot.
- `platform/mensageria/` — Kafka, operação didática de escrita e verificação dos eventos.
- `platform/simulador/` — simulador one-shot da jornada dos três serviços.
- `platform/analytics/` — CDC, Kafka Connect, Iceberg/RustFS, Polaris, Trino, dbt, Airflow, Great Expectations, Superset e consultas de verificação.
- `platform/observability/` — OpenObserve, OTel Collector, Fluent Bit e o log driver Docker da Live 03.
- `services/catalogo/` — serviço NestJS, domínio, borda REST, validação gRPC e eventos de produto do catálogo.
- `.scratch/plataforma/` — especificações e tickets da evolução, em ordem numérica.
- `docs/adr/` — decisões de arquitetura.
- `docs/agents/` — convenções de trabalho do repositório.

## Idioma

O conteúdo didático é escrito em português. Nomes técnicos, comandos e código permanecem em inglês.

## Publicação

O site é publicado no GitHub Pages a cada push na `main`, pelo workflow `site.yml`, em <https://thpoiani.github.io/dio-reference-architecture/>. Em pull requests o build e a verificação rodam, mas nada é publicado.

As tags do repositório (`v0.1.0+live01.networking`, `v0.2.0+live01.edge`, `v0.3.0+live02.analytics` e `v0.4.0+live03.observability`) são fotografias históricas do laboratório e do site naquele ponto. Elas não recebem correções depois, então o site dentro de uma tag pode estar desatualizado. A versão canônica é sempre a da `main` e a do site publicado.
