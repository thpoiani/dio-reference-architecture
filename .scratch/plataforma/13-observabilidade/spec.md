# Spec: Observabilidade e SRE (Live 03)

Status: implementado (validação final)

## Problem Statement

Os serviços das Lives 01 e 02 têm logs em stdout, mas não há correlação ponta a
ponta entre uma requisição HTTP, o banco e os eventos. Uma falha exige procurar
logs por container, sem trace id comum, sem métricas de RED e sem um lugar
único para investigar. A Live 03 precisa tornar investigação, mitigação e
prevenção parte do laboratório, não só um capítulo teórico.

## Solution

- Runtime principal **Docker** (o log driver `fluentd` não existe no Podman).
- Apps e borda escrevem JSON no stdout.
- Docker `fluentd` log driver → **Fluent Bit** → **OTel Collector** →
  **OpenObserve**.
- OTel Collector recebe OTLP de aplicações e `fluent_forward` do Fluent Bit.
- OpenObserve centraliza logs, métricas e traces; UI em `127.0.0.1:8091`.
- Auto-instrumentação nas stacks; spans manuais só onde o automatismo não cobre.
- SRE em uma segunda seção conceitual, com SLO/SLI, runbooks, postmortem,
  DORA e operação assistida por agentes.
- Evidência reproduzível por scripts e deep links de trace.

## Decisões

- **Sem rede nova:** OpenObserve em `admin` + `interna`; collector em `interna` +
  `ponte-pagamentos`; Fluent Bit em `admin` + `interna`.
- **Gateway único:** o padrão agent é documentado como evolução; não há agente
  por zona nesta versão.
- **CDE/analytics:** não entram na primeira versão; a CDE exigiria isolamento
  PCI próprio e analytics fica como evolução.
- **Log driver:** Docker `fluentd`; Fluent Bit remove o envelope e normaliza
  `service_name`/`severity_text`; `Retain_Metadata_In_Forward_Mode Off` é
  obrigatório para o receiver `fluent_forward`.
- **NestJS 12:** zero-code para HTTP/Express/DB/Kafka; `instrumentation-nestjs-core`
  ainda não cobre controllers/providers. Um interceptor manual é evolução.
- **SLO/SLI:** conceitual na seção SRE; dashboards implementados são Golden
  Signals, Trace/Errors e Edge/Provider, sem promessa de SLO.
- **Retenção:** 3 dias, volume local do OpenObserve; S3 é evolução.
- **AI:** MCP nativo do OpenObserve + skill do projeto; Datadog MCP/PUP é
  comparação, não dependência.
- **FastAPI:** `opentelemetry-api==1.45.0` é pin necessário; a 1.46 tornou
  `version`/`logger_provider` keyword-only e o FastAPI 0.165 chama posicionalmente.

## Out of Scope

- RBAC/SSO, HA e retenção de produção.
- Chaos engineering; a falha é controlada com os serviços já existentes.
- Instrumentação de todos os exporters de infraestrutura/cloud no Compose.
- Substituir OpenObserve por Datadog/SigNoz/Grafana no caminho principal.
- Implementar SLO/error budget como alerta de produção.

## Aceite

- `npm run up:observability` sobe apps/borda com o `fluentd` driver.
- `npm run verify:observability` encontra um log via log driver e um trace do
  catálogo no OpenObserve.
- `npm test` continua verde no runtime Docker.
- A documentação separa observabilidade prática de SRE conceitual.
- Nenhum segredo real entra no repositório.

## Tickets

1. [Runtime Docker e log driver](./issues/01-runtime-docker-log-driver.md)
2. [NestJS zero-code e logs JSON](./issues/02-nest-zero-code.md)
3. [Spring OTel + logs ECS](./issues/03-spring-otel-logs.md)
4. [FastAPI OTel + logs JSON](./issues/04-fastapi-otel-logs.md)
5. [Borda Caddy/Kong](./issues/05-borda-caddy-kong.md)
6. [Dashboards, alertas e `openobserve-init`](./issues/06-dashboards-alertas.md)
7. [OpenObserve MCP + skill](./issues/07-mcp-skill.md)
8. [Site: Observabilidade e SRE](./issues/08-site-observabilidade-sre.md)
9. [Avançado: cloud, agent pattern, sampling e FinOps](./issues/09-avancado.md)
