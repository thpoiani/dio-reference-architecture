# Spec: Edge

Status: em implementação incremental

## Problem Statement

Após a segmentação ADR-0021, o laboratório não tem ponto de entrada externo controlado. Precisamos expor rotas públicas mínimas com DNS/TLS, WAF, rate limit e políticas de gateway, sem expor dados, CDE ou admin.

## Solution

Implementar borda conforme ADR-0022: DNS/nomes, Caddy como edge TLS/reverse proxy com Coraza + OWASP CRS, Kong como API gateway com rotas/políticas/upstreams, observabilidade e SIEM. Só Caddy publica portas. O smoke `node scripts/verify-borda.mjs` cobre rotas permitidas, rotas negadas, `429` com `Retry-After` e saúde da borda.

## User Stories

1. Como cliente, quero acessar rotas públicas por nome/HTTPS, com roteamento para serviços corretos.
2. Como operador de segurança, quero WAF, rate limit e deny-by-default na borda.
3. Como mantenedor, quero `pagamentos`/CDE sem rota pública e admin restrito.
4. Como apresentador, quero evidência de rota permitida, bloqueada/limitada e health check.

## Out of Scope

- mTLS interno/service mesh completo.
- DDoS volumétrico gerenciado no lab.
- Gateway de egress completo.
- Compliance PCI formal.
