# Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial

Plataforma de referência de uma série sobre Arquitetura Evolutiva, System Design, Arquitetura de Referência, Observabilidade e SRE.

## O que é isto

Em vez de entregar um sistema pronto e esconder o caminho até ele, a plataforma é construída em público, uma decisão por vez. Cada virada vira um registro que pode ser lido, discutido e comparado com a versão anterior. O material completo fica em um único site.

A plataforma é construída em público, uma decisão por vez. Nesta etapa, o repositório traz o material do curso e o primeiro serviço executável: o catálogo.

## Estado nesta etapa

Existem o site e o laboratório do catálogo: Neo4j, migração e seed com Liquibase, consulta REST de Produtos e Produtos relacionados e validação gRPC unária de Produto. Ainda não há serviço de pedidos, serviço de pagamentos, mensageria nem eventos de produto no Kafka; o contrato gRPC existe, mas nenhum serviço de pedidos o consome nesta etapa. Cada nova capa entra em uma etapa seguinte, na ordem em que as decisões são tomadas.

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

Use Node.js 24, a mesma versão fixada no workflow de CI.

Para verificar o build exatamente como será conferido depois:

```bash
npm run build
npm test
```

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

Para descartar volume e containers e recomeçar do zero: `docker compose --profile verificacao down -v`.

## Estrutura

- `website/` — site Docusaurus com a abertura, a agenda e o caminho reservado dos slides.
- `compose.yaml` — ponto de entrada do laboratório; inclui as composições de plataforma e de serviço.
- `platform/` — Neo4j, migração, seed e verificação one-shot.
- `services/catalogo/` — serviço NestJS, domínio, borda REST e validação gRPC do catálogo.
- `.scratch/plataforma/` — especificações e tickets da evolução, em ordem numérica.
- `docs/agents/` — convenções de trabalho do repositório.

## Idioma

O conteúdo didático é escrito em português. Nomes técnicos, comandos e código permanecem em inglês.

## Publicação

O repositório fica privado durante a construção e será aberto antes de ativar o GitHub Pages. Nenhum remote é criado e nada é publicado automaticamente.
