# 04: Jornada one-shot e narrativa da fronteira PCI

**What to build:** o simulador executa a nova jornada com SSE e os três fatos no Kafka, e o site explica a mudança de fronteira sem transformar o laboratório em promessa de conformidade PCI.

**Blocked by:** 03 (Conclusão do Pedido e resposta por SSE).

**Status:** closed

- [x] O simulador abre o stream SSE após criar o Pedido, pede a validação e espera o evento terminal antes de encerrar.
- [x] `POST /webhooks/pagamentos` e `GET /pagamentos/{id}` saem da jornada; nenhum callback é aberto no simulador.
- [x] A jornada continua lendo `dio.catalogo.produto.v1`, `dio.pedidos.v1` e `dio.pagamentos.v1`, correlacionando `produtoId` e `pedidoId`.
- [x] O guarda estático troca a assertiva de isolamento do ADR-0004 pela assertiva de ausência de campo sensível em evento, SSE e código do simulador, e continua proibindo banco, gRPC direto e import dos serviços.
- [x] A página da jornada usa título com notação C4, diagrama Mermaid, resumo de 30 segundos, fundamentos recolhíveis e referências externas.
- [x] O texto registra explicitamente que o laboratório não é certificado PCI, não emite certificados e mantém a projeção de Produtos fora de escopo.
- [x] Links recíprocos com as páginas de catálogo, pedidos e pagamentos permanecem válidos, e o build do site falha em link quebrado ou needle ausente.
- [x] A jornada é executada duas vezes seguidas sem limpar volumes, com identificadores distintos e o mesmo desfecho terminal.
- [x] Revisões Standards e Spec aplicadas antes do commit, com `git diff --check` e suíte completa verdes.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.
