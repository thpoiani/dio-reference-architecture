# Spec: Networking

Status: em discussão/implementação incremental

## Problem Statement

O laboratório já tem catálogo, pedidos e pagamentos em execução, mas a rede do Compose é plana e expõe portas por serviço. A topologia alvo promete zonas `PUBLIC`, `PRIVATE` e `ISOLATED`, e a Live 1 precisa apresentar a decisão de segmentação com evidência. Sem segmentação, um compromisso amplia o raio de impacto, bancos ficam alcançáveis de forma ampla e a fronteira PCI fica apenas lógica.

## Solution

Registrar e implementar a segmentação de rede conforme [ADR-0021](/adr/0021): 3 zonas e 6 redes, bancos por dono, CDE isolada com ponte explícita para pagamentos/Kafka, break-glass sem porta publicada e egress direto proibido por princípio. A borda foi detalhada pelo ADR-0022. A implementação inclui verificação estática (`node scripts/verify-rede.mjs`) e smoke runtime pela borda (`node scripts/verify-borda.mjs`).

## User Stories

1. Como aluno, quero ver as zonas PUBLIC/PRIVATE/ISOLATED mapeadas para redes concretas, para entender onde cada componente pode estar.
2. Como operador, quero acessar bancos apenas por break-glass, para não expor dados por conveniência.
3. Como mantenedor, quero uma política de rede explícita, para que novos fluxos não entrem sem ADR e teste.
4. Como apresentador, quero evidência clara da segmentação (verificação estática e curl pela borda).
5. Como revisor de segurança, quero que a CDE de pagamentos não seja alcançada por catálogo/borda/público.

## Out of Scope

- TLS, WAF, autenticação, rate limiting, CORS e mapeamento final de rotas (ADR de Edge).
- mTLS/service mesh.
- Gateway de egress implementado.
- Kubernetes NetworkPolicy.
- Conformidade PCI DSS.
