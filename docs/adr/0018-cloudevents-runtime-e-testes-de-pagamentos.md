---
title: ADR-0018 — CloudEvents, runtime Python e testes de pagamentos
slug: /0018
status: accepted
hide_table_of_contents: true
---

O [ADR-0004](./0004-decisoes-tecnicas-de-pagamentos.md) fixou JSON como formato base dos eventos e o [ADR-0016](./0016-contrato-do-webhook-e-resultado-de-pagamentos.md) nomeou os fatos publicados. Faltavam envelope, tópico, runtime e estratégia de testes. Decidimos usar CloudEvents 1.0 structured no tópico `dio.pagamentos.v1`, Python 3.14 em toda a cadeia e TDD com pytest nos casos de uso e traduções.

## Decisões

- **CloudEvents 1.0 structured em JSON.** O envelope contém `specversion`, `type`, `source`, `id`, `time`, `datacontenttype` e `data`. O `source` é `/pagamentos`; o `type` é `io.dio.pagamentos.v1.pagamento-aprovado` ou `io.dio.pagamentos.v1.pagamento-falhado`. Não há schema registry, Avro ou Apicurio neste degrau.
- **Tópico `dio.pagamentos.v1`.** O caminho básico usa um publicador no-op e não exige broker; o profile `mensageria` sobe o Kafka e a instância que publica. Uma instância com broker inalcançável prova o `503` do ADR-0016 e a ausência de evento no tópico.
- **Runtime fixado.** Python `3.14` no `pyproject.toml`, na imagem de build, no interpretador copiado para a imagem final, no CI e no comando local de testes. FastAPI `0.165.0`, Pydantic `2.14.4`, Uvicorn `0.54.0`, psycopg `3.3.9` e confluent-kafka `2.16.2` têm versões fixadas nos requisitos. A imagem final é `gcr.io/distroless/python3-debian13:nonroot` com o interpretador 3.14 copiado do build, conforme ADR-0007: roda como usuário não-root, sem shell, sem `pip` e sem `curl`, e o healthcheck usa o próprio Python.
- **Testes em duas camadas.** pytest cobre casos de uso e traduções com fakes em memória, sem iniciar FastAPI, Postgres ou Kafka. O verificador one-shot do Compose é o seam de aceite: observa webhook, consulta, repetição, eventos no Kafka e falha do broker. Teste interno não substitui a verificação pela borda.
- **CI sem publicação.** O workflow de pagamentos instala dependências e roda pytest com permissão somente de leitura; nenhuma imagem é publicada e nenhuma tag é criada.

## Alternativas consideradas

- **Envelope proprietário:** não adotado porque os dois serviços anteriores já usam CloudEvents e o aluno pode comparar os eventos sem aprender um formato novo.
- **Exigir Kafka no caminho básico:** não adotado porque o laboratório precisa continuar leve e porque a publicação é uma fatia separada.
- **Testar apenas handlers HTTP:** não adotado porque deixaria regras de idempotência e mapeamento sem cobertura rápida.

## Consequências

O verificador de eventos e o verificador REST são serviços one-shot, sem diretório de scripts. A suíte pytest roda sem infraestrutura externa, enquanto o Compose permanece a fonte da verdade sobre o comportamento observável.
