# 02: Verificação do build do site em integração contínua

**What to build:** uma mudança no conteúdo ou na configuração do site dispara o mesmo build usado localmente, e uma falha de build impedem que a mudança avance. Quem mantém o material consegue reproduzir em casa exatamente o que o CI verificou, sem um segundo conjunto de comandos.

**Blocked by:** 01 (Estrutura do repositório e site Docusaurus de pé)

**Status:** ready-for-agent

- [ ] Um workflow executa o build do site em cada mudança relevante
- [ ] O comando usado no workflow é o mesmo disponível para execução local
- [ ] O site configura `onBrokenLinks: 'throw'` e `onBrokenMarkdownLinks: 'throw'` para que link de navegação inválido ou conteúdo quebrado falhe o build
- [ ] O workflow não cria remote, não altera visibilidade do repositório e não publica o site
