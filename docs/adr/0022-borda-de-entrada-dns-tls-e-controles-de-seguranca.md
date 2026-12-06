---
title: ADR-0022 — Borda de entrada, DNS, TLS e controles de segurança
slug: /0022
status: accepted
hide_table_of_contents: true
---

A [ADR-0021](./0021-segmentacao-de-rede-e-zonas-de-confianca.md) definiu a segmentação interna em 5 redes e reservou a zona `PUBLIC`/entrypoint para o ADR de Edge. Com a segmentação aplicada, o laboratório ainda não tem ponto de entrada externo: nenhum serviço publica porta. Este ADR define a borda de entrada: como clientes encontram o sistema, como o tráfego entra com TLS, como é roteado e quais controles de segurança são aplicados antes de alcançar os serviços internos. A decisão é `accepted` em 2026-11-30 para orientar a implementação e a discussão da Live 1.

## Impacto de segurança (OWASP / AWS)

Expor HTTP sem controles na borda amplia abuso e ataque a L7. A [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) mantém parametrização/validação segura no código como defesa primária; WAF é defesa em profundidade. A [OWASP Denial of Service Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html) reforça limites, timeouts e proteção em camadas. A [AWS API Gateway Security Best Practices](https://docs.aws.amazon.com/apigateway/latest/developerguide/security-best-practices.html) recomenda menor privilégio, logging, alarmes, CloudTrail, AWS Config e Security Hub; no laboratório, mapeamos esses controles para equivalentes locais/agnósticos.

| Risco | Controle primário | Controle na borda | Limite |
| --- | --- | --- | --- |
| SQLi/XSS/RCE/LFI | Código seguro, queries parametrizadas, encoding, validação | Coraza + OWASP CRS no Caddy, modo detecção antes de bloqueio | Bypass/falso positivo possível; não corrige código. |
| Abuso/DDoS L7 | App eficiente, cache, idempotência, timeouts | Rate limit, IP restriction, WAF rate-based/challenge onde disponível | Não substitui proteção de DDoS volumétrico L3/L4. |
| Exposição de rota interna | AuthZ no serviço, contrato mínimo | Rotas explícitas, deny by default, sem rota pública para CDE | “Passou pela borda” não é autorização de negócio. |
| Credential stuffing/brute force | Auth robusta, MFA, backoff | Rate limit, IP reputation/allow-deny, CAPTCHA/challenge externo | IP não identifica usuário; NAT/proxy distorcem origem. |
| Vazamento operacional | Least privilege, segredo gerenciado | TLS, headers, admin local, logs sem segredo | Logs precisam redação e retenção. |

## Decisões

- **Topologia de borda.** A entrada pública usa duas camadas L7 no laboratório:

  | Componente | Papel | Responsabilidade | Fora do escopo |
  | --- | --- | --- | --- |
  | **DNS** | Nome do entrypoint | Resolve nome para o edge. No lab: `localhost`/hosts; produção: zona DNS gerenciada (Route 53/Cloud DNS/Azure DNS/Cloudflare). | DNS não recebe tráfego de aplicação. |
  | **Caddy** | Edge reverse proxy + TLS + WAF | Termina TLS, ACME/Let’s Encrypt em ambiente público, HTTP->HTTPS, headers, logs, Coraza + OWASP CRS, roteamento inicial para Kong. | Não é API gateway completo; não hospeda regra de negócio. |
  | **Kong Gateway** | API gateway | Rotas/services, auth de consumidor, rate limit/quota, IP restriction, upstreams/targets, health checks, observabilidade de API. | Não substitui WAF especializado; admin não é público. |

  Caddy é o ponto de WAF porque o Coraza tem integração oficial `coraza-caddy` e a inspeção ocorre após terminação TLS, antes do encaminhamento interno. Kong concentra políticas de API. Essa separação pode ser consolidada em outro ADR se a complexidade operacional não se justificar.

- **Superfície exposta.** Só rotas explicitamente permitidas são publicadas. Deny by default.

  | Fluxo | Entrada | Destino | Exposição |
  | --- | --- | --- | --- |
  | Consulta de produto | `https://<domínio>/produtos*` | Kong -> catálogo | pública |
  | Criação/consulta/acompanhamento de pedido | `https://<domínio>/pedidos*` | Kong -> pedidos | pública |
  | Pagamentos/CDE | — | pagamentos, postgres-pagamentos, provedor-stub | **sem rota pública** |
  | Admin Kong | `127.0.0.1:8001` ou rede de operação | Kong Admin API | local/restrito |
  | Operação/saúde da borda | `127.0.0.1:8081` | Caddy/Kong health | local/restrito |

  O mapeamento exato de paths/métodos, autenticação de operador e contratos públicos finais pode ser endurecido em tickets, mas nenhuma rota nova entra sem atualizar ADR, verificação e docs.

- **TLS e DNS.**
  - **Produção:** Caddy com Automatic HTTPS/ACME. HTTP-01 para host público simples; DNS-01 para wildcard ou emissão sem exposição pública. Certificados de curta duração com renovação automática.
  - **Laboratório:** TLS local/autogerado ou HTTP explícito em loopback para didática; o ADR registra que produção exige TLS válido. Segredos/certs não são commitados.
  - **HSTS, headers e redirect:** habilitados no perfil público; ajustados para não quebrar laboratório local.

- **WAF com Coraza + OWASP CRS.** Caddy carrega Coraza com CRS. Fase inicial em **detecção/contagem** com auditoria; bloqueio habilitado após tuning de falsos positivos. Regras/exceções versionadas. Limites de body/timeout definidos para não degradar SSE e uploads. Coraza/CRS não substitui validação de entrada e queries parametrizadas nos serviços.

- **Rate limit, IP/geo blocking.**
  - **Rate limit:** Kong aplica limites por rota/consumidor/IP conforme política; borda pode ter limite grosseiro. Resposta `429` com `Retry-After`. Estado distribuído (Redis) fica para degrau com múltiplas instâncias.
  - **IP allow/deny:** Kong `ip-restriction` ou regra de edge para listas explícitas; origem real só confiável atrás de proxy confiável (`trusted_ips`/headers reais).
  - **Geo blocking:** não habilitado por padrão no lab. Quando usado, iniciar em observação; base GeoIP pode ter falso positivo e não substitui auth. Implementação pode usar Coraza plugin GeoIP, WAF gerenciado ou CDN.

- **Autenticação/autorização no gateway.** O gateway é PEP, não autoridade final de regra de negócio. Opções suportadas por padrão de mercado: JWT/OIDC (Keycloak, Authentik, Zitadel, Auth0), forward auth/external authorizer, API key/mTLS para consumidores técnicos, OPA/policy para decisões contextuais. O ADR não obriga IdP específico no laboratório inicial; exige que rotas sensíveis tenham política explícita antes de exposição pública real.

- **Observabilidade e SIEM.** Logs de acesso, WAF, rate limit e decisões de auth são emitidos com correlação (request id/trace id). Segredos, tokens e dados sensíveis não são logados. O laboratório pode usar stdout/arquivos/stack local; produção deve encaminhar para plataforma de observabilidade e **SIEM** (ex.: Splunk, Elastic Security, Microsoft Sentinel, Wazuh, OpenSearch Security Analytics) para correlação, detecção, retenção e resposta. Alarmes mínimos: pico 4xx/5xx, 429 anômalo, bloqueios WAF, falha de health check, cert expirando.

- **Escalabilidade e resiliência.** O laboratório aceita uma instância de borda (SPOF) por simplicidade. Produção requer múltiplas instâncias, health checks, balanceamento L4/L7, autoscaling/elastidade, rollout seguro, limites de conexão/timeout e proteção a DDoS na camada do provedor/CDN quando aplicável. Kong upstreams fornecem LB L7 para backends; isso não substitui redundância da própria borda.

## Alternativas consideradas

- **Expor serviços diretamente com portas publicadas:** rejeitada. Contradiz ADR-0021 e amplia superfície.
- **Só Caddy:** simples para proxy/TLS/WAF, mas insuficiente para políticas ricas de API, consumidores, quotas e upstreams de gateway. Pode ser etapa intermediária, não alvo final.
- **Só Kong:** forte em gateway, mas WAF/CRS com Coraza não tem integração nativa equivalente; TLS/ACME também ficariam concentrados sem o encaixe direto do coraza-caddy.
- **Traefik no lugar de Caddy:** alternativa válida, especialmente com orquestradores. Não escolhida como padrão inicial porque a integração Coraza/CRS pedida está mais direta no Caddy; pode ser reavaliada.
- **Nginx/HAProxy/Envoy:** maduros e fortes; exigem mais composição para atingir o mesmo conjunto didático (TLS automático + WAF CRS + gateway API). Ficam como referências.
- **WAF gerenciado de nuvem no lab:** não agnóstico/reproduzível localmente; fica como mapeamento de produção.

## Consequências

O Compose ganha rede `publica` e serviços de borda (Caddy + Kong). Apenas a borda publica portas. Catálogo e pedidos permanecem sem portas de host e recebem tráfego apenas pela cadeia edge. Pagamentos/CDE continuam sem rota pública. A verificação passa a cobrir topologia de borda, portas, rotas permitidas/negadas, health checks e ausência de exposição da CDE.

### Registro de implementação (2026-12-01)

A topologia foi implementada no Compose com estes detalhes concretos:

- **Caddy/WAF.** O build é local porque `ghcr.io/corazawaf/coraza-caddy` respondeu `403 Forbidden` neste ambiente. O `Dockerfile` compila `coraza-caddy/v2` e versiona o OWASP CRS `4.10.0` em `platform/borda/crs`, com `order coraza_waf first` e `SecRuleEngine DetectionOnly`.
- **Kong.** Imagem fixada em `docker.io/library/kong:3.9.5`, modo DB-less, Admin API em `127.0.0.1:8001`, rotas prefixadas `/produtos` e `/pedidos`, rate limiting local de `120/min` e `60/min`.
- **Portas.** Caddy publica `8080` e `127.0.0.1:8081:8081`. A restrição da porta operacional é feita no host; dentro do container o Caddy escuta em todas as interfaces para o port-forward alcançar o processo.
- **Smoke.** `node scripts/verify-rede.mjs` valida 39 serviços em 6 redes. `node scripts/verify-borda.mjs` valida 14 sondas positivas/negativas; com `--rate-limit`, valida `429` e `Retry-After`. `POST /pedidos`, validação e SSE passaram pela borda; `/cde`, `/pagamentos` e admin permanecem sem rota pública.

TLS público/ACME, IdP/OIDC, SIEM externo e múltiplas instâncias de borda permanecem fora do laboratório, conforme os limites deste ADR.

Limites explícitos: uma instância de borda no lab é SPOF; WAF não garante bloqueio total; rate limit local não é distribuído; geo/ip por IP tem falsos positivos/contorno; TLS local não equivale a certificado público; SIEM no lab pode ser apenas logs estruturados/encaminhamento simples.

## Referências

- [ADR-0021 — Segmentação de rede e zonas de confiança](./0021-segmentacao-de-rede-e-zonas-de-confianca.md)
- [ModSecurity/libmodsecurity](https://github.com/owasp-modsecurity/ModSecurity)
- [Coraza WAF](https://coraza.io/docs/tutorials/introduction/)
- [Coraza — OWASP CRS](https://coraza.io/docs/tutorials/coreruleset/)
- [coraza-caddy](https://github.com/corazawaf/coraza-caddy)
- [OWASP Core Rule Set](https://coreruleset.org/)
- [Caddy Automatic HTTPS](https://caddyserver.com/docs/automatic-https)
- [Let’s Encrypt — How it works](https://letsencrypt.org/how-it-works/)
- [RFC 8555 — ACME](https://www.rfc-editor.org/rfc/rfc8555)
- [Kong — Load balancing](https://developer.konghq.com/gateway/load-balancing/)
- [Kong — Rate limiting](https://developer.konghq.com/gateway/rate-limiting/)
- [Kong — IP restriction](https://developer.konghq.com/plugins/ip-restriction/)
- [Traefik Docs](https://doc.traefik.io/traefik/)
- [AWS API Gateway Security Best Practices](https://docs.aws.amazon.com/apigateway/latest/developerguide/security-best-practices.html)
- [AWS WAF](https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html)
- [AWS ALB](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html)
- [AWS NLB](https://docs.aws.amazon.com/elasticloadbalancing/latest/network/introduction.html)
- [OWASP SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [OWASP Denial of Service](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html)
- [CNCF Cloud Native Landscape Guide](https://landscape.cncf.io/guide)
- [Cilium](https://cilium.io/)
- [Kubernetes Network Policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [NIST SP 800-41 Rev. 1](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
- [NIST SP 800-207 Zero Trust](https://csrc.nist.gov/pubs/sp/800/207/final)
