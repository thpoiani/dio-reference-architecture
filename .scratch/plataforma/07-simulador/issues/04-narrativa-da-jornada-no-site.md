# 04: Narrativa da jornada no site

**What to build:** um aluno lê no site o que acontece quando os três serviços são exercitados em sequência. A página mostra o comando de execução do simulador, o papel de cada fronteira, a correlação dos três fatos e o que ainda não existe. Ela liga as páginas de catálogo, pedidos e pagamentos implementados e deixa explícito que a jornada é verificação, não nova arquitetura.

**Blocked by:** 01 (Jornada até o Pedido validado), 02 (Resultado do provedor na jornada), 03 (Três fatos correlacionados no Kafka)

**Status:** ready-for-agent

- [ ] A página `/jornada-simulada` tem título em notação C4, resumo de 30 segundos, fundamentos recolhíveis e referências externas.
- [ ] A página liga as três implementações e a abertura, sem links quebrados.
- [ ] O texto mostra o comando único de execução e explica que o simulador é one-shot, externo aos três contextos e sem portas publicadas.
- [ ] A narrativa afirma que o mesmo `pedidoId` é dado de correlação, não consumo de `pedido-criado`.
- [ ] Guardas no build impedem que a página apresente CDC executado, integração real com provedor, conclusão automática do Pedido ou borda de rede como prontos.
- [ ] O verificador confere a página no HTML renderizado e o diagrama Mermaid na fonte, sem substituir uma checagem pela outra.
