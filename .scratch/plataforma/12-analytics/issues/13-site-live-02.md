# 13: Site da Live 02 e verificação

**What to build:** publicar a seção “6. Dados e Analytics” com badge `LIVE 2`, oito páginas e narrativa da Live 01; atualizar as guardas do site para o novo estado (CDC implementado) com escopo por página.

**Blocked by:** 07, 08, 09, 10, 11, 12

**Status:** in-progress

- [x] Seção no roteiro com badge `LIVE 2` e categorias recolhidas.
- [x] Páginas: Visão geral, Estado atual, Conceitos, Arquitetura, Decisão, Implementação, Operação e governança, Avançado.
- [x] Diagramas C4/Mermaid e queries reproduzíveis.
- [x] Guardas de conteúdo atualizadas para permitir “CDC implementado” apenas na Live 02.
- [x] Consultas de exemplo e resultados reais publicados na página de implementação.
- [x] `npm test` verde, incluindo links e metadados.
- [x] Nenhuma afirmação de futuro apresentada como estado atual.

## Comments

- A seção `6. Dados e Analytics` entrou no roteiro depois de Edge, com `className: 'sidebar-live-2'` e badge `LIVE 2` no CSS.
- Oito páginas em `website/docs/curso/analytics/`: visão geral, estado atual, conceitos, arquitetura, decisão, implementação, operação e governança, avançado.
- A implementação publica comandos, SQL e os resultados reais: 461 pedidos, 32 produtos, `prod-01` 71/30/14, reconciliação 461/181/280/0, PII 461/461/0 e GX 5 suites.
- A abertura deixou de dizer que o Kafka não carrega mudanças de banco e agora aponta para a Live 2. A topologia alvo foi atualizada para RustFS/Polaris.
- `verify-build` lê as oito páginas, exige o badge `LIVE 2`, os links do roteiro, os números reais e os termos centrais; também proíbe “CDC implementado”/“CDC em execução” nas páginas anteriores.
- A página de implementação ganhou o roteiro `npm run demo:dados`, com API → MySQL → evento → CDC → bronze → dbt → silver/gold; a execução de referência fica em `platform/analytics/evidencias/README.md`.
- O texto distingue `bronze_linhas` (append-only, pode repetir em replay) de `bronze_pedidos_unicos`; a silver deduplica por `id`.
- A página ganhou a prova incremental `npm run prova:frescor` e uma segunda evidência visual: 12s do POST ao bronze e 4s desde o último commit.
- A subida limpa (`down -v` + `up --profile core`) foi validada com `seed-pedidos` (30 pedidos), `trino-views-init`, dbt 18 testes e `verify:analytics` verde.
- Build do Docusaurus e `npm --prefix website test` passaram; links quebrados continuam falhando por configuração.
