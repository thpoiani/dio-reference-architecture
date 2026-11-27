# 03: ADR-0001 — papel dos componentes no SaaS

**What to build:** um aluno lê no site a primeira decisão de arquitetura da plataforma, decorrente do documento de produto: o papel de catálogo, pedidos e pagamentos no sistema, suas fronteiras de responsabilidade e como colaboram. É o ponto em que a necessidade de produto vira arquitetura, antes de qualquer escolha técnica de domínio.

**Blocked by:** 02 (Necessidade de produto dos três componentes)

**Status:** ready-for-agent

- [ ] O ADR descreve o papel de cada componente no sistema: catálogo expõe e mantém conhecimento de produtos, pedidos coordena o ciclo de vida do pedido e pagamentos reconcilia o resultado do provedor
- [ ] As fronteiras de responsabilidade dos três componentes estão explícitas, incluindo o que cada um não faz
- [ ] A colaboração entre os componentes aparece em termos de papel, sem detalhar sintaxe de contratos ou tecnologias
- [ ] Os termos que originam a linguagem ubíqua são introduzidos pelo papel de cada componente, com indicação do contexto ao qual pertencem
- [ ] O ADR referencia a necessidade de produto registrada no ticket anterior como motivo da decisão
- [ ] Decisões técnicas detalhadas de stack, contrato, evento e persistência ficam explicitamente reservadas para os ADRs de domínio
- [ ] O ADR está numerado como 0001, publicado no site e com o build verificado
- [ ] Nenhum componente é implementado e nenhum arquivo de contrato, Compose, banco ou simulador é criado neste ticket
