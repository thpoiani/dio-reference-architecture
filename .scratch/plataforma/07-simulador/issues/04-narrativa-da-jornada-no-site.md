# 04: Narrativa da jornada no site

**What to build:** um aluno lê no site o que acontece quando os três serviços são exercitados em sequência. A página mostra o comando de execução do simulador, o papel de cada fronteira, a correlação dos três fatos e o que ainda não existe. Ela liga as páginas de catálogo, pedidos e pagamentos implementados e deixa explícito que a jornada é verificação, não nova arquitetura.

**Blocked by:** 01 (Jornada até o Pedido validado), 02 (Resultado do provedor na jornada), 03 (Três fatos correlacionados no Kafka)

**Status:** ready-for-agent

- [x] A página `/jornada-simulada` tem título em notação C4, resumo de 30 segundos, fundamentos recolhíveis e referências externas.
- [x] A página liga as três implementações e a abertura, sem links quebrados.
- [x] O texto mostra o comando único de execução e explica que o simulador é one-shot, externo aos três contextos e sem portas publicadas.
- [x] A narrativa afirma que o mesmo `pedidoId` é dado de correlação, não consumo de `pedido-criado`.
- [x] Guardas no build impedem que a página apresente CDC executado, integração real com provedor, conclusão automática do Pedido ou borda de rede como prontos.
- [x] O verificador confere a página no HTML renderizado e o diagrama Mermaid na fonte, sem substituir uma checagem pela outra.

## Comments

- 2026-11-28: implementado no commit `ce30d05`. `website/src/pages/jornada-simulada/index.mdx` traz título `C4 Container — jornada simulada`, diagrama Mermaid com o mesmo título na fonte, resumo de 30 segundos, cinco fundamentos recolhíveis, comando único `docker compose --profile simulacao up --build -d`, seção do que ainda não existe e referências externas. A abertura e as páginas de catálogo, pedidos e pagamentos passaram a linkar a jornada, que volta às três implementações, aos ADRs 0001/0004/0012/0013/0018 e ao glossário. `verify-build.mjs` confere frases positivas no HTML renderizado (incluindo os três fatos e as correlações por `produtoId`/`pedidoId`) e o diagrama na fonte; as guardas negativas agora nomeiam afirmações falsas precisas no HTML, como `Pagamentos consome <code>pedido-criado</code>.`, sem rejeitar a negação correta. `verify-ci.mjs` passou a incluir o workflow `simulador.yml`, com actions pinadas por commit e nenhuma publicação. `npm test` no site e no raiz passaram.
