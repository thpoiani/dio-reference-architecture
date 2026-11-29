# Spec: Projeção de Produtos em pedidos e validação local

Status: ready-for-agent

Bloqueado por: ADR-0020 (aceito) e pelos esforços 04 a 08. Catálogo já publica fatos de produto, pedidos já encerra o Ciclo de vida do pedido com autorização por comando e o simulador já acompanha o desfecho por SSE; este esforço troca apenas a origem da decisão de validação.

## Contexto do Produto

A série terminou o esforço 08 com o Pedido concluído por SSE, pagamento autorizado por comando e três fatos correlacionados no Kafka. A validação do Produto, porém, continuava sendo o gRPC unário `pedidos → catálogo` dos esforços 05 e 08. O [ADR-0019](/adr/0019) registrou explicitamente que a projeção de Produtos em pedidos ficava para ADR próprio com autorização explícita; o [ADR-0020](/adr/0020) aceita essa mudança.

O novo cenário didático é mostrar que a decisão do Pedido pode ser síncrona mesmo quando o dado que ela consome chegou de forma assíncrona. Pedidos passa a manter uma cópia local e somente leitura do Produto, alimentada pelos fatos `produto-criado` e `produto-atualizado` do catálogo. Catálogo continua sendo o dono do Produto; pedidos deixa de chamá-lo para validar. Os termos seguem o glossário — Produto, Pedido, Ciclo de vida do pedido, Evento de produto, Validado, Cancelado — com a única adição de "Projeção de Produto", definida como a cópia local usada para validar a referência.

## Problem Statement

A validação por gRPC torna a disponibilidade do catálogo parte do caminho crítico de cada Pedido. Se o catálogo estiver fora do ar, o Pedido não pode avançar, mesmo que pedidos já tenha recebido e armazenado a informação necessária. Para a aluna, isso esconde a diferença entre "o dado existe localmente" e "o dono do dado está respondendo agora".

Ao mesmo tempo, os produtos fixos usados nos laboratórios vêm de um seed em Cypher, não de uma escrita REST, e por isso nunca geraram `produto-criado`. Uma projeção ingênua deixaria `prod-01`, `prod-02` e `prod-03` invisíveis e quebraria os verificadores. A mudança precisa, portanto, tratar o bootstrap dos produtos existentes sem transformar o MySQL de pedidos em uma segunda fonte de verdade nem reintroduzir a chamada remota que se quer remover.

## Solution

Acrescentar uma projeção local de Produto em pedidos, alimentada por um consumidor do tópico `dio.catalogo.produto.v1`, e trocar a implementação da porta `ReferenciaValidator` pela leitura dessa projeção. Um one-shot de backfill, fora dos três contextos, publica `produto-criado` para os Produtos que já existem no catálogo mas não têm evento. O gRPC de validação em pedidos é removido; o servidor gRPC do catálogo permanece para outros usos. A borda REST, o SSE, a autorização por comando e os fatos no Kafka permanecem como no esforço 08.

A entrega é organizada em quatro fatias verticais: leitura local da projeção com remoção do cliente gRPC, consumo e atualização idempotente dos eventos de produto, backfill e compatibilidade dos produtos seed, e narrativa com guardas de build. Cada fatia é verificável pela borda e demoável sozinha.

## User Stories

1. Como aluna, quero criar um Produto no catálogo e validar um Pedido sem que pedidos chame o catálogo, para entender que a decisão pode vir de uma cópia local.
2. Como aluna, quero ver o Produto `prod-01` validado normalmente depois do backfill, para que o laboratório continue funcionando sem recriar os produtos fixos.
3. Como aluna, quero que um Produto indisponível na projeção leve o Pedido a `Cancelado`, para distinguir recusa de produto de falha de pagamento.
4. Como aluna, quero que um Produto sem projeção seja tratado como referência ausente, para ver a consequência da consistência eventual.
5. Como aluna, quero alterar a disponibilidade de um Produto no catálogo e ver a próxima validação mudar de resultado, para observar a propagação do fato até a projeção.
6. Como aluna, quero que a repetição do mesmo fato não altere a projeção, para confiar na idempotência do consumidor.
7. Como aluna, quero que um fato antigo não reverta uma atualização mais recente, para entender a ordenação por `ocorridoEm`.
8. Como aluna, quero que fatos de relacionamento não mudem a validação, para separar dados irrelevantes da decisão.
9. Como aluna, quero continuar acompanhando o desfecho por SSE, para que a troca de origem da validação não mude a experiência do cliente.
10. Como aluna, quero que `POST /pedidos` continue devolvendo `202` com `Location`, para que a criação assíncrona permaneça estável.
11. Como aluna, quero que o Pedido continue indo para `Concluído` ou `Cancelado` após a autorização, para preservar o Ciclo de vida aprendido no esforço 08.
12. Como instrutor, quero um consumidor de fatos de produto em pedidos, para mostrar o primeiro consumo de domínio do Kafka na série.
13. Como instrutor, quero que a leitura da projeção seja síncrona e a atualização assíncrona, para explicar decisão local e consistência eventual sem confundir os dois planos.
14. Como instrutor, quero que o one-shot de backfill esteja fora dos contextos, para mostrar bootstrap de laboratório sem poluir o domínio.
15. Como instrutor, quero que o backfill use o mesmo envelope CloudEvents do catálogo, para que o consumidor não precise de um formato paralelo.
16. Como instrutor, quero que o catálogo continue publicando os três fatos de produto, para preservar o contrato do [ADR-0006](/adr/0006).
17. Como instrutor, quero que a ausência de versão e de chave de partição seja registrada como limite, para não vender ordenação garantida onde ela não existe.
18. Como revisor, quero uma migração explícita para a tabela de projeção, para que o esquema faça parte do rastro da decisão.
19. Como revisor, quero um guarda estático que proíba cliente gRPC de validação e `.proto` copiado em pedidos, para impedir que as duas fontes voltem a conviver.
20. Como revisor, quero que os verificadores one-shot continuem sendo a autoridade de aceite, com asserções positivas e negativas pareadas, para que a projeção não passe com lista vazia.
21. Como mantenedor, quero a porta `ReferenciaValidator` inalterada, para que casos de uso e fakes de JUnit não precisem ser reescritos.
22. Como mantenedor, quero o consumidor atrás de um profile próprio e sem porta publicada, para que o caminho básico continue sem broker.
23. Como mantenedor, quero remover o adaptador gRPC, o `.proto` copiado e a instância de catálogo indisponível usada só pela validação, para não deixar código sem uso.
24. Como mantenedor, quero que o `503 validacao-indisponivel` continue reservado para falha de leitura da projeção, para preservar o contrato da borda sem inventar novo erro.
25. Como dono do produto, quero a especificação de produto de pedidos e o glossário ajustados, para que o material não continue exigindo resposta síncrona do catálogo.
26. Como dono do produto, quero a narrativa do site invertida: a projeção implementada e o gRPC de validação fora do caminho, para que a página acompanhe o código.
27. Como dono do produto, quero links para o ADR-0020 nas páginas afetadas, para que a aluna encontre a decisão por trás da mudança.
28. Como responsável por PCI, quero que nada desta mudança toque o `token`, os fatos de pagamento ou a CDE, para manter a fronteira do esforço 08 intacta.
29. Como agente de IA, quero critérios verificáveis por ticket, para implementar sem inventar requisitos além dos decididos.
30. Como dono do projeto, quero que nada seja publicado neste degrau, para que remote, tags, visibilidade, Pages e imagens continuem sob decisão humana explícita.

## Implementation Decisions

- O ADR-0020 é aceito antes de qualquer código. Ele substitui a validação gRPC de pedidos por leitura local e registra as contradições com ADR-0001, ADR-0003, ADR-0012, ADR-0019 e a especificação de produto de pedidos. Nenhum outro ADR é criado neste esforço.
- A porta `ReferenciaValidator` e o vocabulário `ResultadoValidacao` permanecem intactos no domínio. Uma nova implementação lê um modelo de leitura `ProdutoProjetado` por uma porta de repositório própria; `produtoId` presente e disponível vira `ACCEPTED`, presente e indisponível vira `REJECTED`, ausente vira `MISSING_REFERENCE`, e falha de leitura vira `DEPENDENCY_UNAVAILABLE`. `ValidarPedido` e `ConcluirPedido` não mudam.
- O adaptador gRPC de validação, o `.proto` de validação copiado em pedidos, a configuração do canal do catálogo e seus testes são removidos. O servidor gRPC do catálogo permanece; a verificação da plataforma continua exercitando essa borda.
- Uma migração Liquibase cria a tabela de projeção em MySQL, com `produto_id` como chave primária e colunas para `nome`, `disponivel`, `categoria_id` e `ocorrido_em`. Nenhum seed é gravado nessa tabela pelo aplicativo.
- O consumidor vive em `infra` de pedidos sob um profile Spring `projecao`, separado do profile `mensageria` do publicador. Ele roda em uma instância dedicada, sem porta publicada, conectada ao mesmo MySQL das demais instâncias. Nenhuma porta nova é exposta no host.
- O consumidor lê envelopes CloudEvents 1.0 structured de `dio.catalogo.produto.v1` e decide pelo campo `data.fato`, não pelo sufixo do `type`. `produto-criado` grava o snapshot; `produto-atualizado` mescla somente os campos presentes; `relacionamento-alterado` e fatos desconhecidos são ignorados. A aplicação só substitui o registro quando `ocorridoEm` é mais recente que o valor gravado; eventos com o mesmo instante não revertem o estado atual.
- Um one-shot de backfill, fora dos três contextos, consulta `GET /produtos` do catálogo e lê o próprio tópico antes de publicar: só anuncia `produto-criado` para Produto que ainda não tem fato, com o mesmo envelope, `source` e `type` usados pelo catálogo. Rodadas repetidas não duplicam o anúncio. Ele depende de Kafka e catálogo saudáveis, executa nos profiles `mensageria`, `simulacao` e `verificacao`, termina após publicar e não abre porta. Ele não é seed no MySQL de pedidos nem código de domínio.
- Os verificadores one-shot de pedidos passam a exercitar a projeção: o de projeção prova produto criado por REST até `Concluído`, produto indisponível até `Cancelado` e referência sem evento como `Cancelado`, enquanto o verificador de pedidos mantém os produtos do seed após o backfill, a recusa de pagamento, o `503 pagamento-indisponivel` e acrescenta o `503 validacao-indisponivel` lido de um schema sem a tabela. O cenário de catálogo inalcançado na validação sai, porque a dependência foi removida; a instância que só servia a esse cenário também sai.
- Um guarda estático de layout em pedidos entra em `npm test` e na CI: proíbe cliente gRPC de validação, `.proto` de validação copiado e variável de alvo do catálogo, e exige consumidor de projeção e migração da tabela. Ele é o paralelo do guarda já existente no catálogo e do guarda do simulador.
- A borda REST e o SSE permanecem com os contratos do esforço 08: `202` com `Location` na criação, estado atual e transições no stream, fechamento no estado terminal, `503 validacao-indisponivel` apenas na falha de leitura da projeção. Uma instância de verificação usa um schema sem a tabela de projeção para provar esse `503` sem hook de teste; nenhum dado de Produto, categoria ou evento aparece na resposta.
- O glossário ganha apenas o termo "Projeção de Produto". A especificação de produto de pedidos passa a descrever a confirmação pela cópia local, mantendo a exigência de que a decisão esteja disponível no momento da validação.
- As páginas do site, o diagrama de topologia e as guardas do build são invertidos: a projeção passa a ser apresentada como implementada, o gRPC de validação em pedidos deixa de ser apresentado como caminho da decisão, e o ADR-0020 entra na lista de ADRs verificados. As páginas de jornada, pedidos e abertura linkam a decisão e explicam o limite de consistência eventual.
- Conteúdo didático em português; código, nomes técnicos, comandos e contratos em inglês. Nenhum remote, tag, mudança de visibilidade, Pages, GHCR ou publicação é criado.

## Testing Decisions

- Um bom teste verifica comportamento observável pela interface pública, com valores esperados vindos da spec ou de exemplos independentes, nunca recalculados da mesma forma que a implementação. Fakes substituem colaboradores externos apenas nos seams acordados; nenhum hook de teste entra no código dos serviços.
- Seam 1, já existente: casos de uso de pedidos com fakes da porta `ReferenciaValidator`, do repositório de Pedido e do notificador de estado. Ele prova que as quatro respostas da porta continuam produzindo os mesmos estados e eventos, agora com a projeção como origem.
- Seam 2, novo e puro: tradução do envelope CloudEvents para uma atualização de projeção. JUnit cobre criação, mescla de `produto-atualizado`, descarte de `relacionamento-alterado`, idempotência por `ocorridoEm` e envelope malformado, sem Spring, Kafka ou MySQL.
- Seam 3, autoridade de aceite: verificador one-shot do Compose. Ele prova o caminho completo catálogo → Kafka → projeção → validação → Pedido, com asserções positivas pareadas por guardas que falhariam no estado antigo: gRPC removido, projeção vazia não aprovada e fato antigo sem reversão. A jornada one-shot é executada duas vezes seguidas sem limpar volumes.
- Prior art: `FakeReferenciaValidator`, `ValidarPedidoTest`, `ConcluirPedidoTest`, `ResultadoValidacaoMapperTest` e `EventoPedidoCloudEventsMapperTest` em pedidos; o consumidor de `platform/mensageria/verificar` como modelo de leitura de CloudEvents; `verify.mjs` e `verify-layout.mjs` como modelos de one-shot e guarda estática.
- Testes JUnit e o guarda estático rodam em `npm test` e na CI de pedidos; o one-shot continua sendo executado manualmente no Compose, como nos esforços anteriores. Nenhuma asserção sobre estrutura interna substitui o one-shot.

## Out of Scope

- Remover o servidor gRPC de validação do catálogo ou alterar o contrato `ValidarProduto`; ele permanece como borda pública do catálogo e é verificado pela plataforma.
- Versionar eventos de produto, adicionar chave de partição por `produtoId`, criar fato de remoção, implementar outbox, dead-letter, entrega exatamente uma vez ou transação distribuída.
- Projetar categorias, relacionamentos ou qualquer dado que não participe da decisão de disponibilidade.
- Consumir `pagamento-aprovado`, `pagamento-falhado` ou `pedido-criado` em pedidos, ou alterar a autorização por comando e a fronteira PCI do esforço 08.
- Expor a projeção em rota REST, criar seed da tabela de projeção no aplicativo ou reintroduzir fallback gRPC quando a projeção estiver vazia.
- CDC, schema registry, Avro, borda de rede, autenticação, Kubernetes, OpenTelemetry, agente de IA, certificados reais, remote, tag, mudança de visibilidade, Pages, GHCR e publicação de imagem.

## Further Notes

- A retro final deste esforço é escrita ao final da spec, no mesmo formato das retrospectivas dos esforços 05 a 08.
- A implementação acontece somente depois do ADR-0020 aceito. Toda contradição com decisões anteriores é registrada no ADR, não escondida na narrativa.
- O laboratório continua sem certificado real e sem promessa de conformidade PCI. A consistência eventual da projeção é apresentada como limite didático, não como benefício de desempenho medido.

## Retrospectiva do esforço 09

### O que mudou

A decisão de validar o Produto saiu do gRPC unário e passou a ser uma leitura local em pedidos. O catálogo continua dono do Produto e publica `dio.catalogo.produto.v1`; o consumidor dedicado em pedidos transforma `produto-criado` e `produto-atualizado` em uma projeção somente leitura, e a porta `ReferenciaValidator` devolve as mesmas quatro respostas de antes. A borda REST, o SSE, a autorização por comando e os três fatos correlacionados não mudaram: mudou a origem do dado que a decisão consome.

### O que deu certo

Quatro fatias verticais mantiveram a fronteira observável: projeção e porta, eventos e aplicador, backfill e verificadores, narrativa e guardas. O one-shot de projeção provou que criar e desativar um Produto no catálogo muda a validação do Pedido, e que uma referência sem evento é recusada sem consulta ao dono do Produto. O verificador de pedidos preservou as transições, a reconexão, a recusa, o `503 pagamento-indisponivel` e recuperou o `503 validacao-indisponivel` por um schema sem a tabela de projeção — agora com origem real, sem hook de teste. O backfill passou a ler o tópico antes de publicar: a segunda rodada encontrou `21` fatos conhecidos e anunciou `0` duplicatas. A jornada foi executada duas vezes seguidas sem limpar volumes: `prod-jornada-b416803f` / `6ee325dc-dd53-43f7-aaed-3698b32c157f` / `c97b9827-c07c-49b6-9ec8-40e2fe1726fc` e `prod-jornada-e877d06d` / `3b3ec508-c888-46ec-8bb0-a9a5ecef44b3` / `3156f612-928c-490f-8090-f8eb47bae0f5`, ambos em `Concluído` com três fatos correlacionados. O esforço entrou no commit `29a1d10` e os quatro tickets foram fechados com comentário apontando para ele.

### O que foi difícil

A estabilidade do laboratório não foi garantida pelo código: Neo4j e Kafka entraram em `exit 137` por pressão de memória durante os builds, e dois one-shots só passaram depois de reiniciar os serviços e reconectar o consumidor à rede. O backfill ingênuo duplicaria fatos de Produtos criados por REST; ler o próprio tópico antes de publicar resolveu o problema sem transformar o one-shot em seed do MySQL. No simulador, aquecer a projeção criando Pedidos extras teria inflado os fatos da jornada; o aquecimento agora espera o fato no tópico que a própria jornada já lê, sem Pedido extra e sem consulta a banco.

### Julgamentos de revisão registrados

- **Backfill sem duplicata.** A revisão Spec apontou que publicar para todo Produto retornado por `GET /produtos` repetiria fatos já anunciados. O one-shot passou a drenar o histórico do tópico e publicar só o que não tem `produto-criado`. A janela de drenagem é curta e determinística, coerente com o laboratório; não há promessa de entrega exatamente uma vez.
- **Aquecimento da jornada.** A mesma revisão apontou Pedidos extras criados pelo simulador para esperar a projeção. Como a spec pede uma jornada com um Pedido e três fatos correlacionados, o aquecimento passou a observar o tópico do catálogo pela mesma borda que o simulador já usa no fim da jornada, seguido de um curto intervalo para a propagação.
- **Especificação do catálogo.** A revisão apontou que a especificação de produto do catálogo antecipava a decisão do ADR-0020. O texto voltou ao estado anterior, deixando a sintaxe e a implementação para o ADR, e as guardas do site ganharam o par positivo/negativo que falharia se a frase antiga retornasse.
- **Mapper e sentinel.** A revisão Standards apontou duplicação na construção do `ProdutoProjetado` e um valor `IGNORADO` que não era um fato. O aplicador passou a compartilhar a mescla, e o mapper devolve `Optional.empty()` para fatos desconhecidos; o enum só guarda os dois fatos que a projeção aplica.
- **`ocorridoEm` como string.** Mantivemos o instante como texto ISO do CloudEvents porque ele é gravado assim no envelope e na coluna `ocorrido_em`; a comparação usa `Instant.parse` no aplicador. Um tipo de tempo rico exigiria um contrato de serialização que a spec não pede e seria speculation neste degrau.
- **Controle de falha de leitura.** A revisão Spec questionou a perda do `503 validacao-indisponivel`. Como a spec preserva esse contrato para falha de leitura da projeção, criamos um schema sem a tabela e uma instância dedicada, ambos sob profile `verificacao` e sem porta publicada. Nenhum teste hook entrou no serviço.

### O que fica para depois

Não há tag, remote, mudança de visibilidade, Pages, GHCR ou publicação neste degrau. Nenhum certificado real, PAN, CVV ou afirmação de conformidade PCI entrou no laboratório. Continuam fora de escopo versionamento de evento, chave de partição, remoção de Produto, outbox, dead-letter, entrega exatamente uma vez e qualquer promessa de ordenação forte além da comparação best-effort por `ocorridoEm`.
