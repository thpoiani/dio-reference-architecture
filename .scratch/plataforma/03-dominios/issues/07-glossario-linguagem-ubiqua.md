# 07: Linguagem ubíqua derivada dos ADRs

**What to build:** um aluno consulta um glossário no site e encontra os termos que passaram a ter significado único nas especificações de produto e nos ADRs de catálogo, pedidos e pagamentos. As definições vêm do produto e das decisões, não de uma lista inventada antes delas, e distinguem pedido, evento, comando, produto, categoria e pagamento sem ambiguidade.

**Blocked by:** 04, 05 e 06 (ADR-0002 — decisões técnicas do catálogo; ADR-0003 — decisões técnicas de pedidos; ADR-0004 — decisões técnicas de pagamentos)

**Status:** ready-for-agent

- [ ] O glossário contém os termos centrais dos três domínios derivados das especificações e dos ADRs
- [ ] Cada termo tem uma definição curta em português e indica o domínio ao qual pertence
- [ ] Pedido, evento, comando, produto, categoria e pagamento têm significados distintos e não se sobrepõem
- [ ] Termos que dependem de implementação ainda não realizada não aparecem como se fossem decisão tomada
- [ ] O glossário está publicado no site e linkado a partir da página de abertura, com o build verificado
- [ ] Nenhum código de serviço, contrato ou infraestrutura é criado neste ticket
