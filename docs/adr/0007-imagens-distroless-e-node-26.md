---
title: ADR-0007 — Imagens distroless e Node 26
slug: /0007
status: accepted
---

As imagens do laboratório usavam `node:24-alpine` com shell no runtime. Decidimos alinhar todo o código Node.js ao Node 26 e usar `gcr.io/distroless/nodejs26-debian13:nonroot` no runtime, reduzindo a superfície de ataque e eliminando shell e gerenciador de pacotes da imagem final.

## Decisões

- **Node 26 em todo lugar:** `engines`, workflow de CI, estágio de build e runtime usam a mesma versão major.
- **Runtime distroless nonroot:** serviço e verificadores one-shot usam `gcr.io/distroless/nodejs26-debian13:nonroot`. O estágio de build continua em imagem com npm.
- **Healthchecks sem shell:** onde há healthcheck HTTP, ele é executado pelo próprio `node`, já que a imagem não tem `CMD-SHELL`.

## Alternativas consideradas

- **Manter `node:alpine`:** rejeitado por incluir shell e gerenciador de pacotes no runtime, sem benefício para o laboratório.
- **Node 24 com distroless:** rejeitado para evitar divergência entre build, CI e runtime.

## Consequências

Depuração dentro do container exige a variante `debug` ou logs; o laboratório passa a depender de healthchecks via `node` e dos códigos de saída dos serviços one-shot. O healthcheck fica em `healthcheck.mjs` porque o provider Compose local divide em argumentos separados um `CMD` inline com espaços; `test: ["CMD", "node", "healthcheck.mjs"]` evita essa divisão e também funciona sem shell no runtime distroless.
