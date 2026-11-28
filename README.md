# Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial

Plataforma de referência de uma série sobre Arquitetura Evolutiva, System Design, Arquitetura de Referência, Observabilidade e SRE.

## O que é isto

Em vez de entregar um sistema pronto e esconder o caminho até ele, a plataforma é construída em público, uma decisão por vez. Cada virada vira um registro que pode ser lido, discutido e comparado com a versão anterior. O material completo fica em um único site.

O estado atual e a ordem dos esforços ficam no [mapa da plataforma](.scratch/plataforma/map.md).

## Estado atual

Cada esforço mantém sua `spec.md`, seus tickets em `issues/` e, quando fechado, uma retrospectiva final. O mapa da plataforma é a fonte única da ordem das fatias e do que já pode ser observado em cada serviço; as páginas do site descrevem o estado implementado de catálogo, pedidos e pagamentos.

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

Use Node.js 26, a mesma versão fixada no workflow de CI e no runtime distroless das imagens.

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

Há cinco workflows de CI: `site.yml`, `catalogo.yml`, `pedidos.yml`, `pagamentos.yml` e `simulador.yml`. Todos usam apenas permissão de leitura e não publicam nada. O workflow do site também dispara quando ADRs, especificações de produto ou glossário mudam, porque esses arquivos entram no build do Docusaurus.

### Gotchas locais

- `npm test` usa `python3.14`. Em máquinas com mais de uma versão de Python, coloque o ambiente de pagamentos primeiro no `PATH`: `PATH=services/pagamentos/.venv/bin:$PATH npm test`.
- Evite `--force-recreate` na pilha inteira: em uma execução o Kafka saiu com status `137`. Use `up --build -d` sem essa opção.

## Rodando o laboratório do catálogo

Requer Docker Compose 2.20.3 ou superior.

```bash
docker compose up --build -d
```

Para incluir a verificação e a instância usada no cenário de dependência falha, use o profile `verificacao`:

```bash
docker compose --profile verificacao up --build -d
docker compose --profile verificacao wait verificacao
docker compose --profile verificacao logs verificacao
```

O Compose sobe o Neo4j com a extensão do Liquibase instalada, aplica a migração e o seed como serviços one-shot executados duas vezes e inicia o serviço de catálogo com bordas REST e gRPC. Com o profile ativo, um cliente one-shot verifica as duas bordas: o Produto semeado, o Produto relacionado, a repetição da migração e do seed sem duplicação e os quatro resultados da validação — Produto disponível, Produto ausente, Produto indisponível e dependência falha em uma instância do catálogo cujo Neo4j está inalcançável.

Para consultar manualmente:

```bash
curl http://localhost:3000/produtos/prod-01
```

A borda gRPC unária escuta na porta `50051`; o contrato está em `services/catalogo/proto/validacao.proto`. A verificação usa um cliente one-shot dentro do Compose, sem exigir ferramenta local.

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

O profile `simulacao` também habilita as instâncias de pedidos e pagamentos que publicam fatos e o broker, para que um único comando baste. As demais instâncias de verificação continuam atrás dos profiles `verificacao` e `mensageria`. Para repetir a jornada, rode o primeiro comando outra vez; novos identificadores evitam dependência de volumes limpos. A jornada está descrita em `website/src/pages/jornada-simulada/index.mdx` e o rastro SDD em `.scratch/plataforma/07-simulador/`.

## Estrutura

- `website/` — site Docusaurus com a abertura, a agenda e o caminho reservado dos slides.
- `compose.yaml` — ponto de entrada do laboratório; inclui as composições de plataforma e de serviço.
- `platform/` — Neo4j, migração, seed e verificação one-shot.
- `platform/mensageria/` — Kafka, operação didática de escrita e verificação dos eventos.
- `platform/simulador/` — simulador one-shot da jornada dos três serviços.
- `services/catalogo/` — serviço NestJS, domínio, borda REST, validação gRPC e eventos de produto do catálogo.
- `.scratch/plataforma/` — especificações e tickets da evolução, em ordem numérica.
- `docs/agents/` — convenções de trabalho do repositório.

## Idioma

O conteúdo didático é escrito em português. Nomes técnicos, comandos e código permanecem em inglês.

## Publicação

O repositório fica privado durante a construção e será aberto antes de ativar o GitHub Pages. Nenhum remote é criado e nada é publicado automaticamente.
