---
title: ADR-0021 — Segmentação de rede e zonas de confiança
slug: /0021
status: accepted
hide_table_of_contents: true
---

A topologia alvo na [abertura](/) já prometia zonas `PUBLIC`, `PRIVATE` e `ISOLATED`, mas o laboratório atual executa os serviços em uma rede Compose plana, com portas publicadas por serviço. A Live 1 abre a discussão de rede e borda. Este ADR registra a decisão de segmentação de rede: onde cada componente pode estar, quem pode falar com quem, como dados e pagamentos ficam isolados e quais limites do laboratório são explícitos. A decisão é `accepted` em 2026-11-30 para orientar a implementação antes da Live; a Live apresenta este ADR aceito e a evidência do que foi implementado.

## Impacto de segurança (OWASP)

A [OWASP Network Segmentation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Network_Segmentation_Cheat_Sheet.html) descreve segmentação como núcleo de defesa em profundidade para serviços modernos. Sem segmentação, o compromisso de um componente expande o raio de impacto:

| Cenário de ataque | Sem segmentação | Com a segmentação deste ADR |
| --- | --- | --- |
| Compromisso do servidor web/borda | Atacante pode alcançar banco de dados diretamente. | Borda não participa de redes de dados nem da CDE; só encaminha fluxos permitidos. |
| SQL injection ou RCE em workload | Movimento lateral para outros bancos, broker e serviços. | Cada banco fica em rede do dono; catálogo não alcança MySQL/Postgres; pagamentos não alcança Neo4j/MySQL. |
| Compromisso de banco ou workload | Exfiltração/C2 direto para Internet. | Redes `internal: true` removem rota externa; egress direto é proibido por princípio. |
| Compromisso de serviço em `interna` | Acesso à CDE de pagamentos. | Pagamentos só recebe comando pela `ponte-pagamentos`; Postgres e provedor ficam na `cde`. |
| Bypass de aplicação para banco de outro serviço | Leitura/escrita fora do dono do dado. | Acesso a banco restrito ao serviço dono e rotinas one-shot do mesmo papel. |

A OWASP também alerta que, quando muitas aplicações compartilham a mesma rede, a segmentação deixa de valer no nível de rede e o controle passa para L7. Este ADR assume esse tradeoff explicitamente nas redes `interna` e `ponte-pagamentos`.

## Decisões

- **Zona não é segmento.** `PUBLIC`, `PRIVATE` e `ISOLATED` são zonas de confiança. Cada rede Docker Compose é um segmento dentro de uma zona. O laboratório implementa 5 segmentos internos (`interna`, `dados-catalogo`, `dados-pedidos`, `ponte-pagamentos`, `cde`) e, com o [ADR-0022](./0022-borda-de-entrada-dns-tls-e-controles-de-seguranca.md), a rede `publica` para a borda. A apresentação usa 3 zonas para manter a leitura simples.

  | Rede | Zona | `internal` | Participantes | Propósito |
  | --- | --- | --- | --- | --- |
    | `interna` | PRIVATE | sim | `catalogo`, `pedidos`, `kafka`, `backfill`, `projecao`, verificadores | Comunicação entre workloads privados e com Kafka fora da CDE. |
  | `dados-catalogo` | PRIVATE | sim | `catalogo`, `neo4j`, `migracao-catalogo`, `seed` | Banco do catálogo acessível só pelo seu dono e rotinas one-shot. |
  | `dados-pedidos` | PRIVATE | sim | `pedidos`, `mysql`, `migracao-pedidos` | Banco de pedidos acessível só pelo seu dono e migração. |
  | `ponte-pagamentos` | ISOLATED/ponte | sim | `pedidos`, `pagamentos`, `kafka` | Único caminho para comando de autorização e fatos de pagamento; não é rota pública nem rota de catálogo. |
  | `cde` | ISOLATED | sim | `pagamentos`, `postgres-pagamentos`, `provedor-stub`, `migracao-pagamentos` | Cardholder Data Environment didática: dados, segredos e provedor simulados do pagamento. |

- **Entrypoint externo é definido pelo ADR-0022.** Nenhum serviço de domínio, banco, broker ou provedor publica porta no host. A rede `publica` é usada apenas pela borda/entrypoint, detalhada no [ADR-0022](./0022-borda-de-entrada-dns-tls-e-controles-de-seguranca.md) com TLS, WAF, autenticação, rate limiting e separação de listeners.

- **Superfície exposta.** A borda expõe apenas fluxos necessários em listeners separados e não participa de `dados-catalogo`, `dados-pedidos`, `ponte-pagamentos` nem `cde`. O mapeamento exato é decidido pelo [ADR-0022](./0022-borda-de-entrada-dns-tls-e-controles-de-seguranca.md).

- **Dados por dono.** Cada banco de dados fica em um segmento separado, acessível apenas pelo serviço dono e pela migração/rotina one-shot correspondente. Catálogo não alcança MySQL ou Postgres; pedidos não alcança Neo4j ou Postgres; pagamentos não alcança Neo4j ou MySQL.

- **Acesso a dados é break-glass.** Nenhuma porta de banco é publicada. No laboratório, acesso de operador é feito por `docker compose exec` no container do banco ou por profile administrativo opcional publicado apenas em `127.0.0.1`, desabilitado por padrão. Em produção, o mapeamento esperado é acesso mediado (bastion, AWS SSM Session Manager, Azure Bastion/Entra PIM, GCP IAP/OS Login, Teleport ou equivalente), com credencial de curta duração, aprovação, auditoria e gravação de sessão quando aplicável. VPN permanente para subnet de dados, porta pública de banco, credencial compartilhada e usuário root como caminho normal são anti-padrões.

- **CDE isolada.** Pagamentos é o único workload dual-homed da CDE: participa de `ponte-pagamentos` para receber o comando gRPC `AutorizarPagamento` de pedidos e para publicar fatos de pagamento no Kafka; participa de `cde` para acessar Postgres, provedor simulado e segredos. Pagamentos não participa de `publica`, `interna`, `dados-catalogo` nem `dados-pedidos`. Catálogo, pedidos, website, simulador e tópicos fora do contrato de pagamento não recebem PAN, CVV ou dado sensível de cartão. O `token` é opaco. O laboratório não é certificado PCI DSS e não emite declaração de conformidade.

- **Kafka fora da CDE.** O broker Kafka participa de `interna` e `ponte-pagamentos`. Ele recebe fatos de catálogo e pedidos pela rede interna e fatos de pagamento pela ponte. Catálogo e pagamentos não compartilham rede entre si. A separação por ACL de tópico, autenticação de cliente e política de broker é endurecimento futuro; neste ADR a segmentação de rede é a barreira demonstrada.

- **Política de rede explícita.** A tabela abaixo é a política canônica do laboratório. Qualquer fluxo novo exige atualizar ADR, verificação e documentação. Jobs one-shot (migração, seed, backfill, verificação, projeção) herdam a rede mínima do papel que executam; não ganham rede ampla por conveniência.

  | Fluxo | Rede | Permitido |
  | --- | --- | --- |
  | Cliente/simulador → borda pública | `publica` | sim, via Caddy/Kong (ADR-0022) |
  | Operador local → listener de operação | loopback `127.0.0.1` | sim (ADR-0022) |
  | Borda → pedidos | `interna` | sim (ADR-0022) |
  | Borda → catálogo | `interna` | sim, conforme rotas públicas (ADR-0022) |
  | Catálogo → Neo4j | `dados-catalogo` | sim |
  | Pedidos → MySQL | `dados-pedidos` | sim |
  | Pedidos → pagamentos `50052` | `ponte-pagamentos` | sim, comando gRPC |
  | Pagamentos → Postgres | `cde` | sim |
  | Pagamentos → provedor-stub | `cde` | sim |
  | Catálogo/pedidos/projeção → Kafka | `interna` | sim |
  | Pagamentos → Kafka | `ponte-pagamentos` | sim |
  | Catálogo → pagamentos | nenhuma | não |
  | Pedidos → Neo4j/Postgres-pagamentos | nenhuma | não |
  | Pagamentos → catálogo/pedidos/Neo4j/MySQL | nenhuma | não |
  | Qualquer workload → internet | redes `internal` | não |
  | Internet → workload/banco/broker | sem porta publicada | não |

- **Egress é princípio, não implementação completa.** Nenhum workload de domínio deve ter saída direta para a internet. No laboratório, redes `internal: true` removem a rota externa, mas não provam allowlist por FQDN, porta, método ou payload. Quando houver dependência externa real, a saída deve passar por gateway/proxy de egress com allowlist, resolução DNS controlada, log e alerta. A motivação inclui impedir exfiltração de dados e comunicação com C2 após compromisso de workload ou banco, conforme destacado pela OWASP. A implementação desse padrão é discutida em Edge/Segurança e decidida em ADR próprio quando houver fluxo externo.

- **Serviços de suporte futuros.** Logging, métricas, tracing, CI/CD, backup e console administrativo só entram com permissão mínima explícita, fluxo documentado e sem acesso amplo a todos os dados/CDE. Logs centralizados devem ser recebidos por coletor separado; compromisso de workload não pode permitir alterar histórico central. Monitoramento e CI/CD não recebem acesso permanente e irrestrito a dados sensíveis.

- **Segmentação é verificável.** A implementação deve incluir checagem estática do modelo Compose (portas publicadas, membros por rede, `internal: true`), uma verificação runtime com sondas positivas e negativas, e um `curl` simples para a apresentação. A verificação não afirma conformidade PCI; ela prova as propriedades de rede declaradas neste ADR.

## Alternativas consideradas

- **Manter rede plana:** rejeitada porque não demonstra zonas, permite alcance lateral desnecessário e contradiz a topologia alvo. O impacto descrito pela OWASP — acesso direto a banco após compromisso web, movimento lateral e C2 — permanece sem mitigação.
- **8 redes com separação de operação e de eventos por produtor:** rejeitada nesta etapa por custo cognitivo alto para a Live; os limites remanescentes ficam registrados.
- **5 redes juntando bancos em um segmento:** rejeitada porque catálogo passaria a alcançar o MySQL e pedidos o Neo4j, removendo a separação por dono.
- **Publicar bancos para acesso do operador:** rejeitada porque transforma break-glass em superfície permanente.
- **VPN permanente para dados:** rejeitada como caminho normal; acesso mediado e auditável é preferível.
- **Pagamentos na rede interna:** rejeitada porque destrói a fronteira da CDE.
- **Dois clusters Kafka:** rejeitado porque duplica infraestrutura sem necessidade; a ponte de rede e, no futuro, ACLs, resolvem o isolamento do fluxo.
- **Gateway de egress agora:** adiado porque o laboratório não tem dependência externa real; o princípio e os controles ficam registrados.

## Consequências

A implementação cria a topologia de 5 redes internas e a rede `publica` da borda no Compose, remove portas publicadas de workloads e bancos e adiciona verificação estática. A borda/entrypoint é detalhada no [ADR-0022](./0022-borda-de-entrada-dns-tls-e-controles-de-seguranca.md). O README e as páginas do site passam a descrever a segmentação, o break-glass e os limites do laboratório.

Limites explícitos do Docker Compose: participar de uma rede não é o mesmo que política de porta ou direção; `ponte-pagamentos` permite que pedidos e pagamentos se alcancem na rede, e a política pretendida é “apenas gRPC 50052 de pedidos para pagamentos”. `internal: true` impede rota externa, mas não implementa allowlist de egress por destino. Redes compartilhadas (`interna`, `ponte-pagamentos`) simplificam a aula, mas o controle fino por porta/direção/identidade fica para L7/policy em produção, como a própria OWASP observa quando muitas aplicações compartilham rede.

Este ADR não implementa TLS, WAF, autenticação, rate limiting, mTLS, certificados reais, provedor real, conformidade PCI DSS, gateway de egress ou Kubernetes. Esses pontos ficam para ADRs próprios: Edge/borda, identidade entre serviços, egress controlado e política de rede em orquestrador.

## Referências

- [OWASP Network Segmentation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Network_Segmentation_Cheat_Sheet.html)
- [NIST SP 800-41 Rev. 1 — Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
- [NIST SP 800-215 — Guide to a Secure Enterprise Network Landscape](https://csrc.nist.gov/pubs/sp/800/215/final)
- [AWS Networking Best Practices — Network Segmentation](https://aws.github.io/aws-networking-best-practices/security/segmentation/)
- [AWS Well-Architected — Security Pillar](https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html)
- [AWS — Prevent data exfiltration with AWS egress controls](https://aws.amazon.com/blogs/security/prevent-data-exfiltration-aws-egress-controls-for-cloud-workloads/)
- [Azure Well-Architected — Segmentation](https://learn.microsoft.com/en-us/azure/well-architected/security/segmentation)
- [Google Cloud — Best practices and reference architectures for VPC design](https://cloud.google.com/architecture/best-practices-vpc-design)
- [NIST SP 800-207 — Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
- [NIST SP 800-53 Rev. 5 — Security and Privacy Controls](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final)
- [PCI SSC — Guidance for PCI DSS Scoping and Network Segmentation](https://pcisecuritystandards.org/documents/Guidance-PCI-DSS-Scoping-and-Segmentation_v1_1.pdf)
- [CIS Controls v8.1](https://www.cisecurity.org/controls/cis-controls-list)
- [CIS Docker Benchmark](https://www.cisecurity.org/benchmark/docker)
- [CIS Kubernetes Benchmark](https://www.cisecurity.org/benchmark/kubernetes)
- [Kubernetes — Network Policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [RFC 1918 — Address Allocation for Private Internets](https://www.rfc-editor.org/rfc/rfc1918)
- [RFC 4193 — Unique Local IPv6 Unicast Addresses](https://www.rfc-editor.org/rfc/rfc4193)
- [RFC 8446 — TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
- [RFC 8705 — OAuth 2.0 Mutual-TLS Client Authentication and Certificate-Bound Access Tokens](https://www.rfc-editor.org/rfc/rfc8705)
- [RFC 9099 — Operational Security Considerations for IPv6 Networks](https://www.rfc-editor.org/rfc/rfc9099)
