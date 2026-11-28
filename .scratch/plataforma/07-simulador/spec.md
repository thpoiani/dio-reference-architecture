# Spec: Simulador da jornada ponta a ponta

Status: ready-for-agent

Bloqueado por: 04-implementacao-catalogo, 05-implementacao-pedidos e 06-implementacao-pagamentos. Os três serviços já existem; este esforço apenas os exercita em conjunto.

## Contexto do Produto

Catálogo, pedidos e pagamentos já rodam no laboratório, cada um com seu banco, sua borda e seus eventos. Cada serviço foi verificado isoladamente por serviços one-shot: o catálogo provou consulta, validação gRPC e eventos; pedidos provou criação, consulta, validação no catálogo e `pedido-criado`; pagamentos provou webhook, consulta de apoio, `pagamento-aprovado`, `pagamento-falhado` e preparação do Postgres. O que falta é a prova de que os três funcionam **juntos**, na ordem de uma jornada que um aluno pode reconhecer como uma compra observável.

O simulador é infraestrutura de verificação, não um novo contexto delimitado e não uma peça da topologia alvo. Ele não possui dados, não expõe contrato e não fica rodando: é um serviço one-shot do Compose que representa o papel de quem opera o laboratório. Os termos desta spec seguem o glossário: Produto, Pedido, Ciclo de vida do pedido, Resultado do provedor, Pagamento, Evento e Comando.

A fronteira do ADR-0004 continua intacta. O simulador encadeia chamadas externas e usa o mesmo `pedidoId` como dado de correlação na jornada, mas **não** faz pagamentos consumir `pedido-criado`, não cria consumidor de evento em nenhum serviço e não adiciona integração síncrona entre contextos. A jornada é dirigida de fora; a arquitetura dos serviços não muda.

## Problem Statement

Hoje o aluno precisa entender três conjuntos separados de comandos, um por serviço, para acreditar que a plataforma funciona. Ver um verificador verde para catálogo, outro para pedidos e outro para pagamentos não prova que um Produto criado no catálogo chega a um Pedido validado e que o Resultado do provedor correspondente é reconhecido por pagamentos. A dúvida que sobra é justamente a do system design: as fronteiras funcionam quando exercitadas em sequência?

Também falta uma resposta simples para "o que o aluno faz com isso?". Sem uma jornada única, a série termina com três fatias corretas e nenhum caminho que mostre o valor de tê-las juntas. Sem um único comando que execute essa jornada, a verificação depende de decorar portas, profiles e tópicos.

## Solution

Acrescentar um simulador one-shot ao Compose, fora dos três contextos, que executa uma jornada completa pelas bordas públicas e lê os três tópicos do Kafka para correlacionar os fatos. A jornada começa com um Produto no catálogo, passa pela criação e validação de um Pedido — cuja validação gRPC acontece dentro de pedidos — e termina com o Resultado do provedor enviado ao webhook de pagamentos e conferido pela consulta de apoio. O mesmo `pedidoId` aparece nos três eventos, mas apenas como dado que o simulador repassa; nenhum serviço passa a conhecer os outros por isso.

A entrega é organizada em quatro fatias verticais, cada uma verificável de fora e demoável sozinha: jornada até o Pedido validado, jornada até o Resultado do provedor reconhecido, correlação dos três eventos no Kafka e narrativa no site. O simulador usa apenas REST e Kafka, não acessa bancos nem importa código dos serviços, e roda sob um profile próprio para não pesar o caminho básico do laboratório.

## User Stories

1. Como aluno, quero um único comando que execute a jornada dos três serviços, para ver a plataforma funcionando de ponta a ponta sem decorar portas e profiles.
2. Como aluno, quero que a jornada crie um Produto no catálogo, para começar com a oferta que o pedido vai referenciar.
3. Como aluno, quero que a jornada crie um Pedido apontando para esse Produto, para ver o Comando de criação atravessando a fronteira entre contextos.
4. Como aluno, quero pedir a validação do Pedido, para ver o Catálogo confirmar o que foi pedido por meio da validação gRPC que pedidos já possui.
5. Como aluno, quero ver o Pedido no estado `Validado` pela borda REST de pedidos, para acompanhar o Ciclo de vida do pedido sem inspecionar o banco.
6. Como aluno, quero enviar o Resultado do provedor ao webhook de pagamentos com o `pedidoId` da jornada, para reconhecer a fronteira com o sistema externo simulado.
7. Como aluno, quero consultar o Pagamento pelo identificador devolvido, para conferir que o resultado reconhecido corresponde ao que foi enviado.
8. Como aluno, quero que o simulador seja repetível sem limpar volumes, para rodar a jornada quantas vezes a aula precisar.
9. Como aluno, quero ler `produto-criado` no tópico do catálogo, para ver o Produto que criei anunciado como Evento.
10. Como aluno, quero ler `pedido-criado` no tópico de pedidos com o mesmo `produtoId`, para ligar o fato do catálogo ao Pedido da jornada.
11. Como aluno, quero ler `pagamento-aprovado` no tópico de pagamentos com o mesmo `pedidoId`, para ligar o Resultado do provedor ao Pedido da jornada.
12. Como aluno, quero que os três eventos estejam em CloudEvents 1.0 com JSON legível, para comparar envelopes dos três contextos sem schema registry.
13. Como aluno, quero ver o simulador falhar quando um dos fatos falta, para confiar que o comando realmente prova a jornada.
14. Como instrutor, quero executar a jornada em aula a partir de um único serviço one-shot, para interromper em qualquer ponto e explicar uma fronteira.
15. Como instrutor, quero que o simulador fique fora dos três contextos, para que a ferramenta de aula não vire um quarto domínio no material.
16. Como instrutor, quero manter pagamentos isolado, para que o `pedidoId` na jornada não seja confundido com consumo de `pedido-criado`.
17. Como instrutor, quero que a validação gRPC continue dentro de pedidos, para não criar uma quarta borda síncrona entre o simulador e o catálogo.
18. Como revisor, quero observar a jornada só por REST e Kafka, para que a verificação meça comportamento público e não estado interno dos bancos.
19. Como revisor, quero asserções positivas e guardas negativas, para que uma regressão que desligue um dos três serviços derrube o simulador.
20. Como mantenedor, quero um profile próprio para o simulador, para que o laboratório básico continue leve e sem broker.
21. Como mantenedor, quero que o simulador não publique portas no host, para não disputar portas com o site e com os serviços locais.
22. Como mantenedor, quero o rastro SDD linkado em cada ticket, para apontar a origem de cada linha escrita.
23. Como agente de IA, quero critérios verificáveis por ticket, para implementar sem inventar requirements além dos já decididos.
24. Como dono do produto, quero que nada desta etapa altere contratos dos três serviços, para que a jornada seja apenas verificação do que já existe.
25. Como dono do produto, quero uma página no site que mostre a jornada executada e o que ainda não existe, para que o material não transforme verificação em promessa de arquitetura alvo.
26. Como mantenedor, quero que nada seja publicado neste degrau, para que visibilidade e Pages continuem sob decisão humana explícita.

## Implementation Decisions

- O simulador é um serviço one-shot do Compose em `platform/simulador`, fora dos contextos de catálogo, pedidos e pagamentos. Ele não é um domínio, não persiste estado e não aparece na topologia alvo.
- O arquivo de composição do simulador é incluído pelo `compose.yaml` raiz, mantendo o padrão de responsabilidades separadas por arquivo. Nenhum diretório `scripts/` é criado.
- O serviço roda sob o profile `simulacao` e depende de `catalogo`, `pedidos-mensageria`, `pagamentos-mensageria` e `kafka` saudáveis. Ele não publica portas no host e termina após a jornada.
- A implementação usa Node.js 26, `fetch` nativo e `kafkajs`, o mesmo runtime dos verificadores one-shot de catálogo e pedidos. Não há cliente de banco, não há chamada gRPC direta e não há import de código dos três serviços.
- A jornada usa, em ordem: `POST /produtos`, `POST /pedidos`, `POST /pedidos/{id}/validacao`, `POST /webhooks/pagamentos` e `GET /pagamentos/{id}`. A validação gRPC `pedidos → catálogo` permanece encapsulada em pedidos, conforme ADR-0012.
- Os identificadores da jornada são únicos por execução, para que a repetição não dependa de volumes limpos. O `pedidoId` enviado a pagamentos é o mesmo devolvido por pedidos, apenas como dado de correlação, conforme ADR-0004.
- Os fatos são lidos de `dio.catalogo.produto.v1`, `dio.pedidos.v1` e `dio.pagamentos.v1`. Cada envelope é conferido como CloudEvents 1.0 structured em JSON, conforme ADR-0006, ADR-0013 e ADR-0018.
- A correlação exige que `produto-criado` carregue o `produtoId` da jornada, que `pedido-criado` carregue esse `produtoId` e o `pedidoId` devolvido por pedidos, e que `pagamento-aprovado` carregue o mesmo `pedidoId` e o `pagamentoId` devolvido pelo webhook.
- Nenhum consumidor de `pedido-criado` é criado em pagamentos. O simulador lê os tópicos para verificar; ele não altera o contrato de nenhum serviço nem transforma evento em comando.
- A página `/jornada-simulada` descreve a jornada executada com título em notação C4, resumo de 30 segundos, fundamentos recolhíveis e referências externas, e liga as páginas de catálogo, pedidos e pagamentos implementados.
- Um verificador estático complementar guarda que o simulador continua externo: composição com profile e dependências corretas, ausência de clientes de banco e ausência de import de código dos serviços. Ele não substitui a execução do one-shot.
- Nenhum ADR novo é criado: as decisões aplicadas vêm do ADR-0001, ADR-0004, ADR-0006, ADR-0012, ADR-0013 e ADRs 0015 a 0018.
- O conteúdo didático permanece em português; nomes técnicos, comandos e código permanecem em inglês.
- Nenhum remote, tag, mudança de visibilidade, Pages ou publicação de imagem é criado neste spec.

## Testing Decisions

- Há um seam principal de aceite: o simulador one-shot do Compose. Toda afirmação sobre a jornada é observada por HTTP e pelos três tópicos do Kafka; nenhuma asserção lê banco ou detalhe interno dos serviços.
- A jornada é verificada por uma asserção positiva em cada passo: `201` no Produto e no Pedido, `200` na validação com estado `Validado`, `201` no webhook e `200`/correspondência na consulta do Pagamento.
- Cada fato no Kafka é verificado pelo envelope CloudEvents e pelos campos de correlação. A ausência de qualquer fato derruba o simulador; não há espera silenciosa nem verificação que passe com lista vazia.
- A guarda negativa da jornada é a falha do simulador quando um dos três serviços não responde ou quando um dos três fatos não aparece. O one-shot não pode terminar com sucesso parcial.
- A repetição é verificada pela execução do simulador duas vezes seguidas sem limpar volumes, com novos identificadores na segunda execução.
- Testes unitários com `node:test` cobrem apenas a lógica de decisão do simulador — montagem das requisições, extração de fatos por correlação e validação de envelope — com fatos em memória. Eles são o ciclo vermelho-verde do desenvolvimento; o one-shot continua sendo o critério de aceite.
- O verificador estático é um seam secundário de guarda estrutural, no mesmo espírito de `verify-layout.mjs` do catálogo: prova que o simulador não virou cliente de banco nem quarto domínio.
- O build do site permanece como seam secundário: confere a página nova, os links entre as páginas dos três serviços e a ausência de afirmações sobre CDC executado, consumo de eventos ou integração real com provedor.

## Out of Scope

- Mudança em qualquer contrato REST, gRPC ou de evento dos três serviços.
- Consumo de `pedido-criado` por pagamentos, conclusão automática do Pedido e reconciliação entre domínios.
- CDC com Debezium, Kafka Connect, slots de replicação, tópicos de mudança ou transformações de linha.
- Integração real com provedor de pagamento, valores, moedas, impostos, estornos e conciliação bancária.
- Interface gráfica para o simulador, painel interativo, autenticação e API pública para a jornada.
- Borda de rede, ingress, Kubernetes, Cilium, observabilidade com OpenTelemetry, agente de IA e qualquer peça da topologia alvo.
- Novos ADRs além dos já registrados.
- Publicação de imagens no GHCR, criação de remote, tags de versão, mudança de visibilidade, GitHub Pages e geração de slides.

## Further Notes

- O simulador não substitui os verificadores one-shot de cada serviço: ele os complementa com uma sequência que cruza as três fronteiras. Falhas de dependência e broker inalcançável continuam sendo exercitadas pelos verificadores específicos, não pela jornada.
- A ordem dos tickets segue dependências reais: a jornada até o Pedido validado precede o Resultado do provedor; os dois precedem a leitura dos fatos; os três precedem a narrativa.
- O comando de execução e a interpretação da saída entram na página do site para que o aluno possa reproduzir a jornada sem ler o código do simulador.
- Cada ticket é fechado com comentário apontando o commit que o implementou, mantendo o rastro da especificação até o código.
