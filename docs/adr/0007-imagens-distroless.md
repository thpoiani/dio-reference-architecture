---
title: ADR-0007 — Imagens distroless dos runtimes
slug: /0007
status: accepted
hide_table_of_contents: true
---

As imagens do laboratório usavam `node:24-alpine`, `eclipse-temurin:21-jre-alpine` e `python:3.14-slim` no runtime, com shell e gerenciador de pacotes. Decidimos manter as versões fixadas de cada linguagem e usar imagens distroless nonroot no runtime dos três serviços e dos verificadores one-shot, reduzindo a superfície de ataque e eliminando shell e gerenciador de pacotes da imagem final. Esta decisão foi estendida em 2026-11-28 para cobrir Java e Python; os ADRs 0014 e 0018 continuam fixando as versões de cada runtime.

## Decisões

- **Versões fixadas em toda a cadeia:** Node 26 (`engines`, CI, build e runtime), Java 21 (`java.version`, build, CI e runtime) e Python 3.14 (`pyproject`, build, CI e runtime) não mudam por causa da imagem base.
- **Runtime Node distroless:** serviço e verificadores one-shot usam `gcr.io/distroless/nodejs26-debian13:nonroot`. O estágio de build continua em imagem com npm.
- **Runtime Java distroless:** o serviço de pedidos usa `gcr.io/distroless/java21-debian13:nonroot`; o build continua em `maven:3.9.11-eclipse-temurin-21`. O entrypoint da imagem é zerado para que o mesmo runtime sirva tanto ao `java -jar app.jar` quanto à classe de healthcheck.
- **Runtime Python distroless:** serviço e verificadores one-shot usam `gcr.io/distroless/python3-debian13:nonroot`, que fornece as bibliotecas de sistema exigidas pelas extensões nativas, como `libffi`, sem shell nem gerenciador de pacotes. O build em `python:3.14-slim`, também Debian 13, instala as dependências em `/deps`; a imagem final copia o interpretador 3.14, `libpython3.14` e a stdlib, zera o entrypoint e coloca `python` 3.14 à frente no `PATH`. `pip` e `setuptools` ficam apenas no build. Usar somente o Python 3.13 da imagem base obrigaria a mudar a versão fixada no ADR-0018.
- **Healthchecks sem shell:** Node usa `healthcheck.mjs` executado pelo `node`, Java usa a classe `Healthcheck` executada por `java -cp`, e Python usa `healthcheck.py` executado pelo próprio interpretador. Nenhum `CMD-SHELL`, `wget` ou `curl` entra no runtime.

## Alternativas consideradas

- **Manter `node:alpine`, `temurin:alpine` e `python:slim`:** rejeitado por incluir shell e gerenciador de pacotes no runtime, sem benefício para o laboratório.
- **Python 3.13 da imagem distroless sem o interpretador copiado:** rejeitado porque trocaria a versão fixada no ADR-0018 e exigiria reconstruir as dependências nativas para outra ABI.
- **`gcr.io/distroless/cc-debian13:nonroot`:** rejeitado porque não traz `libffi.so.8`, necessária para `ctypes` e, por consequência, para o `psycopg`.
- **Imagem `debug` com busybox no runtime:** rejeitada porque reintroduziria o shell que a decisão remove.
- **Node 24 com distroless:** rejeitado para evitar divergência entre build, CI e runtime.

## Consequências

Depuração dentro do container exige a variante `debug` ou logs; o laboratório passa a depender de healthchecks executados pelo próprio runtime e dos códigos de saída dos serviços one-shot. O healthcheck Node fica em `healthcheck.mjs` e o Python em `healthcheck.py` porque o provider Compose local divide em argumentos separados um `CMD` inline com espaços; `test: ["CMD", ...]` evita essa divisão e funciona sem shell. Em Java, o healthcheck é uma classe sem dependência de Spring, copiada como `.class` para a imagem final. A imagem Python carrega stdlib e dependências copiadas do build e aponta `LD_LIBRARY_PATH` para `libpython3.14`; qualquer mudança de versão do Python exige atualizar juntos build, CI, `pyproject.toml` e os caminhos copiados.
