# 02: Verificação do build do site em integração contínua

**What to build:** uma mudança no conteúdo ou na configuração do site dispara o mesmo build usado localmente, e uma falha de build impedem que a mudança avance. Quem mantém o material consegue reproduzir em casa exatamente o que o CI verificou, sem um segundo conjunto de comandos.

**Blocked by:** 01 (Estrutura do repositório e site Docusaurus de pé)

**Status:** ready-for-agent

- [x] Um workflow executa o build do site em cada mudança relevante
- [x] O comando usado no workflow é o mesmo disponível para execução local
- [x] O site configura `onBrokenLinks: 'throw'` e `onBrokenMarkdownLinks: 'throw'` para que link de navegação inválido ou conteúdo quebrado falhe o build
- [x] O workflow não cria remote, não altera visibilidade do repositório e não publica o site

## Comments

- 2026-11-27: implementado no commit `f105abe`. O mesmo `npm ci` → `npm run build` → `npm test` roda localmente e no workflow, com Node.js 24, gatilhos limitados ao site, permissão somente de leitura e checkout sem credenciais persistidas. Revisão nos eixos Standards e Spec aplicada antes do commit; links de navegação e links Markdown quebrados foram verificados separadamente, ambos com falha do build. Nenhum remote foi criado e nada foi publicado.
