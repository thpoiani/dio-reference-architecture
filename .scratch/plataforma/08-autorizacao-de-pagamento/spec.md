# Spec: Autorização de pagamento por comando e resposta por SSE

Status: closed

Bloqueado por: ADR-0019 (aceito) e pelos esforços 04 a 07. Os três serviços e o simulador existem; este esforço altera a fronteira entre pedidos e pagamentos e a forma como o cliente acompanha o desfecho.

## Contexto do Produto

A série terminou o esforço 07 com uma jornada one-shot que cria um Produto, cria e valida um Pedido, envia o Resultado do provedor ao webhook de pagamentos e correlaciona os três fatos no Kafka. A jornada provava que os contextos funcionavam juntos, mas não respondia ao cliente se o Pedido tinha sido concluído: o estado `Concluído` existia no glossário e no modelo, mas nenhuma rota o disparava. O [ADR-0010](/adr/0010) registrava essa limitação explicitamente.

O novo cenário didático é um componente de pagamentos que precisa respeitar o escopo PCI. Isso desloca a cobrança para um comando dirigido e torna o provedor externo uma chamada feita por pagamentos, não um webhook recebido por ele. Pedidos continua responsável pelo Ciclo de vida do pedido e passa a encerrá-lo com o resultado da autorização; o cliente acompanha esse desfecho por um stream SSE. Os termos seguem o glossário: Produto, Pedido, Ciclo de vida do pedido, Resultado do provedor, Pagamento, Evento e Comando. Nenhum termo novo é introduzido: `Concluído` deixa de ser apenas reconhecido pelo modelo e ganha uma transição real.

A validação do Produto por gRPC no catálogo permanece como decisão didática do [ADR-0003](/adr/0003) e do [ADR-0012](/adr/0012). A projeção de Produtos em pedidos, embora seja o caminho ideal discutido, fica fora deste esforço e depende de autorização e ADR próprios.

## Problem Statement

O webhook do [ADR-0016](/adr/0016) inverte a direção da conversa: o provedor decide e pagamentos apenas reconhece. Em um cenário com fronteira PCI, isso deixa duas perguntas sem resposta. Primeiro, como pedidos obtém a decisão necessária para concluir o Ciclo de vida do pedido sem transformar o resultado em uma corrida entre eventos? Segundo, como o cliente que abriu o Pedido fica sabendo do desfecho sem consultar repetidamente a borda REST?

Além disso, a jornada atual termina em pagamentos: o simulador envia o webhook, consulta o Pagamento e lê os tópicos, mas o Pedido permanece `Validado`. A aluna vê três fatos correlacionados e não vê o Pedido concluído. Sem uma resposta dirigida ao cliente, a plataforma demonstra observabilidade, mas não demonstra a decisão de negócio que o Pedido precisa tomar.

## Solution

Acrescentar um comando gRPC de `pedidos` para `pagamentos`, um provedor simulado chamado por `pagamentos` e um stream SSE em `pedidos`. O Pedido é criado com `202`, validado no catálogo como hoje e, em seguida, autorizado por gRPC. Pagamentos chama o `provedor-stub`, registra o Pagamento com `pedidoId` como chave de idempotência, devolve o resultado no comando e publica o fato de domínio para extensibilidade. Pedidos transita para `Concluído` ou `Cancelado` e transmite a mudança ao cliente conectado. O simulador passa a abrir o stream antes de pedir a validação e a conferir o estado final pelo SSE, mantendo a leitura dos três tópicos do Kafka como verificação.

A entrega é organizada em quatro fatias verticais: contrato e provedor simulado, autorização em pagamentos, conclusão do Pedido com SSE, e jornada/narrativa atualizadas. Cada fatia é verificável pela borda e demoável sozinha. A fronteira PCI é tratada como propriedade do desenho: nenhum dado de cartão cruza para pedidos, Kafka, logs ou SSE; apenas um `token` opaco trafega no comando.

## User Stories

1. Como aluna, quero criar um Pedido e receber `202` com `Location`, para saber que o processamento continua após a criação.
2. Como aluna, quero abrir um stream SSE para o Pedido, para receber o desfecho sem fazer polling.
3. Como aluna, quero ver o estado atual no primeiro evento do stream, para não perder informação se eu conectar depois da criação.
4. Como aluna, quero ver o Pedido transitar para `Concluído` quando a cobrança for aprovada, para entender onde o Ciclo de vida termina.
5. Como aluna, quero ver o Pedido transitar para `Cancelado` quando a cobrança falhar, para distinguir falha de pagamento de recusa do Produto.
6. Como aluna, quero que o stream feche no estado terminal, para não ficar presa a uma conexão sem mais informação.
7. Como aluna, quero repetir a validação do mesmo Pedido sem gerar outra cobrança, para confiar na idempotência por `pedidoId`.
8. Como aluna, quero ver um `503 pagamento-indisponivel` quando o provedor não responde, para saber que nenhuma aprovação foi inventada.
9. Como instrutor, quero pedidos chamando pagamentos por gRPC, para mostrar um Comando com resposta esperada entre contextos.
10. Como instrutor, quero que pagamentos chame um provedor simulado por requisição direta, para mostrar a fronteira com sistema externo sem webhook de entrada.
11. Como instrutor, quero um provedor com resultado determinístico por `token`, para alternar aprovação e falha sem aleatoriedade.
12. Como instrutor, quero que `pedido-criado` continue sem assinante interno, para não confundir o comando de pagamento com consumo de Evento.
13. Como instrutor, quero os fatos de pagamento publicados como hoje, para mostrar extensibilidade sem transformar evento em decisão do Pedido.
14. Como responsável por PCI, quero que nenhum dado de cartão apareça em proto, tópico, log ou SSE, para manter os outros contextos fora da CDE.
15. Como responsável por PCI, quero um `token` opaco e segredos separados em pagamentos, para reduzir o escopo da cobrança.
16. Como responsável por PCI, quero a fronteira documentada com mTLS na topologia alvo e o limite didático explícito no laboratório, para não prometer conformidade certificada.
17. Como revisor, quero o resultado devolvido no gRPC e o fato publicado com o mesmo `resultado`, para conferir que as duas saídas não divergem.
18. Como revisor, quero um one-shot que prove aprovação, falha e indisponibilidade do provedor, para cobrir os três caminhos pela borda.
19. Como mantenedor, quero o `.proto` copiado em pedidos, para manter o padrão do ADR-0012 sem biblioteca compartilhada.
20. Como mantenedor, quero remover o webhook e seu caso de uso sem deixar código sem uso, para que o laboratório não descreva duas entradas concorrentes.
21. Como mantenedor, quero que a validação gRPC no catálogo continue intacta, para separar esta mudança da decisão de projeção.
22. Como mantenedor, quero que nenhum ADR além do ADR-0019 seja criado neste degrau, para preservar o rastro de decisões.
23. Como agente de IA, quero critérios verificáveis por ticket, para implementar sem inventar requisitos além dos decididos.
24. Como dono do produto, quero a especificação de pagamentos e o glossário ajustados à nova regra, para que o material não continue exigindo webhook.
25. Como dono do produto, quero a página da jornada atualizada com o novo fluxo e com os limites PCI, para que o aluno não confunda laboratório com conformidade.
26. Como mantenedor, quero nada publicado neste degrau, para que remote, tags, visibilidade, Pages e imagens continuem sob decisão humana explícita.

## Implementation Decisions

- O contrato gRPC `AutorizarPagamento` é definido em um `.proto` de pagamentos e copiado para pedidos, sem pacote compartilhado, conforme o ADR-0012. A requisição contém `pedidoId`, `valor`, `moeda` e `token`; a resposta contém `pagamentoId`, `resultado` e `motivo`. Nenhum campo de cartão é definido.
- O servidor gRPC de pagamentos escuta em porta própria e faz parte do serviço base, sem depender do profile `mensageria`; o cliente gRPC em pedidos é sempre o adaptador real, com deadline de 3 segundos.
- O `provedor-stub` é um componente de infraestrutura do laboratório, fora dos três contextos, executado como serviço do Compose na composição de pagamentos. Ele recebe os mesmos campos não sensíveis e devolve `aprovado` ou `falhado` de forma determinística: `token` com o prefixo `recusar-` produz falha; qualquer outro produz aprovação.
- Pagamentos mantém o agregado imutável e o repositório próprios do ADR-0015. A chave de idempotência passa a ser o `pedidoId`, com restrição de unicidade criada por migração Liquibase; o `evento_id` é derivado do `pedidoId` para preservar o formato do evento.
- O caso de uso de autorização chama o provedor, persiste o Pagamento e publica o fato, nessa ordem. Falha do provedor não persiste nem publica; falha do broker aplica a compensação existente e responde `503` com o resultado, sem aprovar silenciosamente.
- `POST /webhooks/pagamentos`, seu DTO, seu mapeador e seu caso de uso são removidos. `GET /pagamentos/{id}` e `GET /health` permanecem. `GET /pagamentos/{id}` continua sendo apoio ao laboratório, não contrato para outros contextos.
- Os eventos `pagamento-aprovado` e `pagamento-falhado` mantêm envelope, tópico e campos do ADR-0018, sem `token`, valor ou dado de cartão. Nenhum consumer é adicionado em pedidos nem em pagamentos.
- Pedidos ganha uma porta de autorização no domínio e um adaptador gRPC isolado em `infra`; o caso de uso aplica a resposta ao agregado: aprovado leva a `Concluído`, falhado leva a `Cancelado`, indisponibilidade não altera o estado.
- `POST /pedidos` passa a responder `202` com `Location: /pedidos/{id}` e corpo com `id`, `produtoId` e `estado: Criado`. `POST /pedidos/{id}/validacao` continua disparando a validação no catálogo e, quando aceita, dispara a autorização, respondendo `200` com o estado final ou `503 pagamento-indisponivel`.
- `GET /pedidos/{id}/eventos` emite `text/event-stream`: primeiro o estado atual lido do repositório, depois cada transição até `Concluído` ou `Cancelado`. O registro de streams é em memória, por `pedidoId`, e a reconexão volta a ler o estado atual. Nenhuma porta nova é publicada no host.
- A borda de pedidos não expõe `motivo` do provedor nem qualquer dado do comando de pagamento; o SSE carrega apenas `pedidoId`, `estado` e, no evento terminal, `pagamentoId`.
- A especificação de produto de pagamentos deixa de exigir webhook e passa a descrever a cobrança iniciada por Comando; a especificação de produto de pedidos registra o acompanhamento por SSE como forma de consulta do ciclo. O glossário passa a citar a autorização como exemplo de Comando. Nenhum termo novo é adicionado.
- O simulador abre o SSE logo após criar o Pedido, pede a validação e espera o evento terminal. O `GET /pagamentos/{id}` sai da jornada; os três tópicos continuam sendo lidos e correlacionados por `produtoId` e `pedidoId`.
- Os verificadores one-shot existentes são ajustados: o de pagamentos deixa de exercitar webhook e passa a exercitar autorização aprovada, recusada e indisponível; o guarda estático do simulador troca a assertiva de isolamento do ADR-0004 pela assertiva de que nenhum campo sensível aparece em evento, SSE ou código do simulador.
- A narrativa do site descreve a jornada com SSE e o comando gRPC em título com notação C4, diagrama Mermaid, resumo de 30 segundos, fundamentos recolhíveis e referências externas. O texto registra que o laboratório não é certificado PCI e que não emite certificados.
- A fronteira PCI é documentada como CDE restrita a pagamentos, Postgres, `provedor-stub` e segredos; mTLS é decisão para a topologia alvo, enquanto o laboratório usa rede Compose isolada e tokens fictícios. A ausência de certificados reais é apresentada como limite didático.
- Conteúdo didático em português; código, nomes técnicos, comandos e contratos em inglês. Nenhum remote, tag, mudança de visibilidade, Pages, GHCR ou publicação é criado.

## Testing Decisions

- O ciclo vermelho-verde começa nos casos de uso: pytest para autorização, idempotência, compensação do broker e tradução do resultado do provedor; JUnit com fake da porta de autorização para as três transições do Pedido e para a inalteração do estado na indisponibilidade.
- O adaptador gRPC é verificado apenas pelo seam externo do Compose, com o mesmo padrão do verificador de validação do catálogo: nenhum hook de teste entra no código dos serviços.
- Um verificador one-shot de pagamentos prova a autorização aprovada e recusada pelo `token`, a repetição com o mesmo `pedidoId` sem segunda cobrança, o `503` com provedor inalcançável e o `503` com broker inalcançável, além dos fatos no Kafka.
- Um verificador one-shot de pedidos prova `202` na criação, o primeiro evento SSE com o estado atual, a transição terminal, o fechamento do stream e o `503 pagamento-indisponivel` com o provedor fora do ar.
- O simulador one-shot é o seam principal de aceite da jornada: Produto, Pedido, validação no catálogo, autorização em pagamentos, SSE terminal e os três fatos correlacionados. Sucesso parcial não é aceito.
- A execução é repetida duas vezes seguidas sem limpar volumes, com identificadores únicos por execução, para provar que a idempotência não depende de estado zerado.
- Guardas estáticas complementam os one-shots: nenhum campo de cartão em proto, tópico, log ou SSE; nenhum consumidor de `pedido-criado`; nenhum consumidor de evento de pagamento em pedidos; nenhum webhook remanescente no código de pagamentos.
- O verificador do site confere o título C4, o diagrama Mermaid no fonte e as needles no HTML renderizado, incluindo a frase que nega certificação PCI e a frase que mantém a projeção fora de escopo.
- `npm test`, pytest, os testes Java e `git diff --check` permanecem verdes antes de cada commit. Revisões Standards e Spec são aplicadas antes de fechar cada ticket.

## Out of Scope

- Projeção de Produtos em pedidos, substituição do gRPC `pedidos → catálogo` e qualquer novo ADR além do ADR-0019.
- Consumo de `pedido-criado` por pagamentos, consumo de `pagamento-aprovado` ou `pagamento-falhado` por pedidos e qualquer consumidor novo em contexto de domínio.
- CDC com Debezium, Kafka Connect, slots de replicação e tópicos de mudança.
- Provedor de pagamento real, credenciais reais, PAN, CVV, valores financeiros complexos, impostos, estornos e conciliação bancária.
- Certificados, mTLS efetivo no laboratório, auditoria de conformidade e declaração de certificação PCI DSS.
- Webhook de entrada em pagamentos e endpoint de callback no simulador.
- Interface gráfica, autenticação de usuário, multitenancy e API pública para o SSE.
- Borda de rede, ingress, Kubernetes, Cilium, OpenTelemetry, agente de IA e qualquer outra peça da topologia alvo.
- Remote, tags de versão, mudança de visibilidade, GitHub Pages, publicação de imagem e slides.

## Further Notes

- O ADR-0019 contradiz explicitamente o ADR-0004, o ADR-0016, a especificação de produto de pagamentos e os dois pontos do ADR-0010 sobre resposta e `Concluído`. A atualização da especificação de produto no ticket 01 é parte da mudança de regra de negócio, não um ajuste cosmético.
- A ordem dos tickets segue dependências reais: contrato e provedor antes da autorização; autorização antes da conclusão com SSE; os três antes da jornada e da narrativa.
- O `resultado` continua sendo `aprovado` ou `falhado` na borda de pagamentos e no evento. Pedidos usa apenas o estado do Pedido na borda e no SSE; nenhum termo novo é criado no glossário.
- A retro final deste esforço entra no fim desta spec, seguindo o padrão dos esforços 05 e 06.
- Cada ticket é fechado com comentário apontando o commit que o implementou, mantendo o rastro da especificação até o código.

## Retrospectiva do esforço 08

### O que mudou

A jornada deixou de terminar em pagamentos e passou a fechar o Ciclo de vida do Pedido. O comando gRPC substituiu o webhook de entrada, o `provedor-stub` trocou a callback por uma chamada dirigida e o SSE entregou ao cliente o que antes só existia no modelo: `Validado → Concluído` ou `Validado → Cancelado`. Os três fatos do Kafka continuam correlacionados, mas agora são verificação e extensibilidade, não o mecanismo da decisão.

### O que deu certo

Separar quatro fatias verticais manteve cada fronteira observável: contrato e provedor, autorização em pagamentos, conclusão em pedidos e, por fim, jornada e narrativa. O verificador one-shot de pedidos provou as três transições, o fechamento do stream, a reconexão e os dois `503` sem hook de teste. O verificador de pagamentos provou aprovação, recusa, repetição sem segunda cobrança, provedor inalcançável e broker inalcançável. O `ConcluirPedido` tirou a orquestração do controller e manteve a borda sem `motivo`, `token` ou valor. A jornada final foi executada duas vezes seguidas sem limpar volumes: `prod-jornada-b7e8b905` / `4a14744c-5b99-4684-9687-2e468da02132` e `prod-jornada-011e6841` / `68a341b2-5185-40fe-b426-e78030e72f73`, ambos em `Concluído` com três fatos correlacionados. A primeira tentativa de aceite ainda revelou um guarda do simulador restritivo demais para `pagamentoId` e `disponivel`; os dois campos são permitidos pela spec e o guarda foi corrigido antes das duas execuções válidas. O esforço entrou no commit `0e63540` e os quatro tickets foram fechados com comentário apontando para ele.

### O que foi difícil

A reconexão do SSE precisou voltar a ler o repositório, não reconstruir histórico em memória; por isso o `pagamentoId` passou a fazer parte do agregado e da tabela de pedidos. A falha do broker também exigiu cuidado: compensar o registro e purgar o produtor evita que uma mensagem antiga reapareça depois da resposta `503`. Na narrativa, o ponto sensível foi descrever a fronteira PCI sem transformar um laboratório com token fictício em promessa de conformidade.

### Julgamentos de revisão registrados

- **Campo sensível e repetição de mapeamento.** O revisor Standards apontou duplicação entre o mapeamento do comando e o da resposta em pagamentos. Mantivemos os mapeadores explícitos: são duas direções de uma fronteira, e extrair uma abstração compartilhada daria mais acoplamento do que remove. A guarda estática continua proibindo `token`, `valor`, PAN e CVV em evento, SSE e código do simulador.
- **Primitive Obsession e Data Clumps.** `SolicitacaoAutorizacao` repete `pedidoId`, `valor`, `moeda` e `token`, e o `token` é uma string. Aceitamos o desenho neste degrau porque o próprio ADR-0019 manda copiar o `.proto` sem biblioteca compartilhada: um tipo rico de domínio em pedidos e outro em pagamentos recriaria o acoplamento que a decisão evita. Se uma regra financeira real entrar, esse é o ponto a revisar com novo ADR.
- **`token` no corpo da validação.** O revisor Spec questionou o parâmetro opcional em `POST /pedidos/{id}/validacao`. Ele é um knob do laboratório, não contrato entre contextos: o caminho normal continua lendo `PAGAMENTO_TOKEN`/`pedidos.pagamentos.token`, definido fora de pedidos, e o prefixo `recusar-` existe apenas para exercitar a recusa sem duplicar instância. Como o objetivo do esforço é verificável pela borda e nenhum dado de cartão entra na requisição, registramos o aceite com a ressalva de que a origem do token permanece decisão do laboratório.
- **`pagamentoId` e migração em pedidos.** O mesmo revisor questionou o campo no agregado de pedidos. Ele é exigido pela spec: o primeiro evento do SSE é o estado atual lido do repositório e o evento terminal precisa trazer o `pagamentoId`. Sem persistir o identificador, a reconexão devolveria um estado incompleto. A migração em pedidos é, portanto, consequência direta do requisito de reconexão, não uma projeção de Produtos nem nova decisão de domínio.
- **Tradução gRPC estreita.** Pedidos traduz apenas `UNAVAILABLE` e `DEADLINE_EXCEEDED`; qualquer outro código permanece como falha de transporte e não é inventado como aprovação. Um `resultado` fora do contrato também falha alto, em vez de virar `INDISPONIVEL`. Isso evita que detalhe do servidor vaze para a borda REST.
- **Idempotência sequencial.** A spec fixa a ordem provedor → persistência → publicação. A repetição sequencial devolve o Pagamento registrado sem segunda cobrança; a restrição de unicidade impede dois registros, mas este laboratório não promete serializar chamadas concorrentes ao provedor. Tratar concorrência exigiria outra decisão e novo ADR.

### O que fica para depois

A projeção de Produtos em pedidos continua fora de escopo e depende de ADR próprio com autorização explícita. Nenhum remote, tag, mudança de visibilidade, Pages, GHCR ou publicação foi criado. Nenhum certificado real, PAN, CVV ou provedor de pagamento entrou no laboratório, e nenhuma afirmação de conformidade PCI foi feita.
