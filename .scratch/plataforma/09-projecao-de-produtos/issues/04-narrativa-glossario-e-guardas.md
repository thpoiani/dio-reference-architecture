# 04: Narrativa, glossário e guardas de build

**What to build:** a aluna encontra no site o mesmo desenho que o código executa: a projeção implementada, o gRPC de validação fora do caminho do Pedido e o limite de consistência eventual explicado sem promessa de garantia que o laboratório não oferece.

**Blocked by:** 03 (Backfill dos produtos seed e verificador one-shot).

**Status:** ready-for-agent

- [ ] A especificação de produto de pedidos e o glossário descrevem a confirmação pela cópia local e definem "Projeção de Produto" sem adicionar outros termos.
- [ ] As páginas do site, o diagrama de topologia e a narrativa da jornada usam título em notação C4, Mermaid, resumo de 30 segundos, fundamentos recolhíveis e referências externas.
- [ ] O texto liga a mudança ao ADR-0020, registra que catálogo continua dono do Produto e explica que a decisão é síncrona sobre dado propagado de forma assíncrona, sem ordenação ou entrega garantidas.
- [ ] As guardas do build são invertidas: exigem a projeção implementada, proíbem apresentar a validação gRPC como caminho atual e verificam ADRs 0001 a 0020 com links válidos.
- [ ] A jornada é executada duas vezes seguidas sem limpar volumes, com identificadores distintos e o mesmo desfecho terminal.
- [ ] Revisões Standards e Spec são aplicadas antes do commit, com suíte completa e `git diff --check` verdes.
- [ ] A retro final é escrita na spec e os quatro tickets são fechados com comentário apontando o commit que os implementou.
