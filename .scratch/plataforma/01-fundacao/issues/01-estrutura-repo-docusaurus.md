# 01: Estrutura do repositório e site Docusaurus de pé

**What to build:** um aluno abre o repositório e encontra um README que explica em poucos minutos o que é a plataforma de referência e para onde a série evolui, e um site que builda com uma página de abertura trazendo a topologia do artefato, a agenda das Lives e o padrão de leitura em camadas: resumo de 30 segundos, fundamentos recolhíveis e aprofundamento com referências externas. O caminho dos slides fica reservado no mesmo site, sem gerar slides agora. Nenhum componente, contrato, glossário ou Compose entra neste ticket.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] O repositório tem um README na raiz com o título "Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial", visão geral e lista das três Lives com suas datas
- [ ] O site Docusaurus builda localmente sem erro e sua navegação inclui a página de abertura e um caminho reservado para os slides
- [ ] A página de abertura apresenta a topologia alvo do PDF e distingue o que é implementado do que fica para Lives futuras
- [ ] Cada capítulo do material segue o padrão resumo de 30 segundos → fundamentos em bloco recolhível → aprofundamento com referências externas
- [ ] As referências externas apontam para DIO, AWS Well-Architected, CNCF, Martin Fowler e Mark Richards
- [ ] O conteúdo didático está em português e os termos técnicos e comandos permanecem em inglês
- [ ] O site segue as regras de branding da DIO lidas do repositório de skills, sem instalar `dio-brand` ou `dio-slides` no projeto nesta etapa
- [ ] Existe um arquivo de exemplo de variáveis de ambiente e um ignore que mantém segredos e artefatos locais fora do repositório
- [ ] Nenhum remote é criado e nada é publicado como parte deste ticket

## Comments

- 2026-11-27: implementado no commit `5c87043`. Build do site e `npm test` verificados localmente; revisão nos eixos Standards e Spec aplicada antes do commit. Nenhum remote foi criado e nada foi publicado.
