# 01: Correções de consistência da Live 01

**What to build:** corrigir as afirmações desatualizadas da Live 01 antes de publicar a Live 02: abertura descrevendo a borda como inexistente e pedidos validando no catálogo, ADR-0022 chamando a borda de Live 2 e README com a contagem errada de workflows.

**Blocked by:** None (can start immediately)

**Status:** in-progress

- [x] A abertura descreve a borda como implementada e a observabilidade/IA como pendente.
- [x] A abertura descreve pedidos validando pela projeção local (ADR-0020), não pelo catálogo.
- [x] O diagrama alvo da abertura tem nota distinguindo topologia alvo de estado atual.
- [x] O ADR-0022 referencia a Live 1, não a Live 2.
- [x] O README lista os seis workflows, incluindo `rede.yml`.
- [x] `npm test` na raiz continua verde.

## Comments

- 2026-12-02: correções aplicadas em `website/docs/curso/plataforma/abertura.mdx`, `docs/adr/0022-...` e `README.md`. O build do site e o `npm test` da raiz passaram. Guardas adicionadas ao `verify-build.mjs`/`verify-ci.mjs` para impedir a volta das frases antigas. Commit pendente.
