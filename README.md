# Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial

Plataforma de referência de uma série sobre Arquitetura Evolutiva, System Design, Arquitetura de Referência, Observabilidade e SRE.

## O que é isto

Em vez de entregar um sistema pronto e esconder o caminho até ele, a plataforma é construída em público, uma decisão por vez. Cada virada vira um registro que pode ser lido, discutido e comparado com a versão anterior. O material completo fica em um único site.

A plataforma é construída em público, uma decisão por vez. Nesta tag, o repositório traz apenas a estrutura do material e o site; as decisões sobre a plataforma aparecem nas etapas seguintes.

## Estado nesta tag

Nesta primeira tag existem apenas a estrutura do repositório e o site. Ainda não há serviços, contratos, bancos, migrações, Compose ou rede implementados. As decisões e a implementação entram nas etapas seguintes, uma por vez, na ordem em que são tomadas.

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

## Estrutura

- `website/` — site Docusaurus com a abertura, a agenda e o caminho reservado dos slides.
- `.scratch/plataforma/` — especificações e tickets da evolução, em ordem numérica.
- `docs/agents/` — convenções de trabalho do repositório.

## Idioma

O conteúdo didático é escrito em português. Nomes técnicos, comandos e código permanecem em inglês.

## Publicação

O repositório fica privado durante a construção e será aberto antes de ativar o GitHub Pages. Nenhum remote é criado e nada é publicado automaticamente.
