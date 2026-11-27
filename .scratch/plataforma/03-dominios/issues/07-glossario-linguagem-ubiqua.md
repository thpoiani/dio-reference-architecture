# 07: Linguagem ubíqua derivada dos ADRs

**What to build:** um aluno consulta um glossário no site e encontra os termos que passaram a ter significado único nas especificações de produto e nos ADRs de catálogo, pedidos e pagamentos. As definições vêm do produto e das decisões, não de uma lista inventada antes delas, e distinguem pedido, evento, comando, produto, categoria e pagamento sem ambiguidade.

**Blocked by:** 04, 05 e 06 (ADR-0002 — decisões técnicas do catálogo; ADR-0003 — decisões técnicas de pedidos; ADR-0004 — decisões técnicas de pagamentos)

**Status:** ready-for-agent

- [x] O glossário contém os termos centrais dos três domínios derivados das especificações e dos ADRs
- [x] Cada termo tem uma definição curta em português e indica o domínio ao qual pertence
- [x] Pedido, evento, comando, produto, categoria e pagamento têm significados distintos e não se sobrepõem
- [x] Termos que dependem de implementação ainda não realizada não aparecem como se fossem decisão tomada
- [x] O glossário está publicado no site e linkado a partir da página de abertura, com o build verificado
- [x] Nenhum código de serviço, contrato ou infraestrutura é criado neste ticket

## Comments

- 2026-11-27: implementado no commit `f9d7be9`. O glossário canônico está em `GLOSSARY.md` na raiz, com o conteúdo em `docs/glossary/GLOSSARY.md` e publicação em `/glossario` por terceira instância de docs do site; a separação de diretórios evita o loader MDX duplo que a configuração apontando para a raiz causava. Revisão nos eixos Standards e Spec aplicada antes do commit. O verificador cobre 21 termos com domínio e definição, os estados e eventos nomeados nas especificações e nos ADRs, as distinções entre pedido, produto, categoria, pagamento, evento e comando, a origem nas três especificações e nos quatro ADRs, a ausência de estruturas de implementação e o link da abertura. `npm run build` e `npm test` verdes. Nenhum código de serviço, contrato ou infraestrutura foi criado.
