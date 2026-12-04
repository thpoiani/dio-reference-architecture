# 06: Dashboards, alertas e openobserve-init

**What to build:** provisionar 3 dashboards e 3 alertas por script idempotente.

**Status:** done

- [x] `Golden Signals · DIO`, `Trace Explorer · DIO`, `Edge e Provedor · DIO`.
- [x] `lab_erro_spans`, `lab_latencia_pagamentos`, `lab_erro_borda_5xx`.
- [x] Destino `lab-webhook` (webhook público de laboratório).
- [x] Script `openobserve-init.mjs` idempotente por título/nome.
- [x] Serviço `openobserve-init` no profile `observability`.
- [x] `verify:observability` valida 3 dashboards e 3 alertas.

## Limite

O destino não é um pager. SLO/error budget não são implementados.
