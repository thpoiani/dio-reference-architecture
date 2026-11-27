# Spec: Implementação de pedidos

Status: closed

Bloqueado por: 03-dominios (ADR-0003 e glossário) e 04-implementacao-catalogo (contrato gRPC e tópico de eventos)

## Contexto do Produto

Pedidos é o segundo Contexto delimitado a sair do papel. A especificação de produto fixou o ciclo de vida do pedido como informação possuída, com os estados Criado, Validado, Concluído e Cancelado, e exigiu criação, consulta, validação síncrona no catálogo e anúncio do pedido criado. O ADR-0003 registrou Java 21 com Spring Boot, MySQL, REST, gRPC unário ao catálogo, Kafka em JSON e DDD tático; o glossário deu significado único a pedido, ciclo de vida e evento. Falta o comportamento observável: um serviço que rode no laboratório e responda pelas bordas decididas, consumindo o catálogo já implementado.

Java 21 é uma escolha deliberada e não um atraso a esconder. O serviço é tratado como um componente existente que pode vir a ser modernizado em uma etapa futura, com evidência e passos limitados, não com reescrita especulativa. O ADR-0009 registra esse enquadramento.

## Problem Statement

Hoje o contrato gRPC do catálogo existe e o tópico do catálogo é observável, mas ninguém consome um nem lê o outro. O aluno vê a validação como texto no ADR e não consegue ligar a resposta do catálogo a uma transição real do ciclo de vida do pedido. Também não há um segundo serviço que mostre, na prática, como contextos diferentes mantêm modelos próprios e se falam por contrato e evento.

Sem o pedido implementado, a narrativa evolutiva para no primeiro serviço. Pagamentos não teria um consumidor para os eventos de pedido, e a discussão futura sobre modernização não teria um componente concreto e com comportamento capturado para servir de base.

## Solution

Implementar pedidos como quatro fatias verticais curtas, cada uma verificável no limite externo do laboratório: criação e consulta do ciclo de vida, validação síncrona consumindo o catálogo, publicação do pedido criado no Kafka e, por fim, a página do site que registra o estado implementado. Cada fatia atravessa persistência, domínio, borda e verificação; nenhuma entrega fica presa a uma camada isolada.

O laboratório é reproduzido por Compose com composições separadas por responsabilidade de serviço e de plataforma. A migração e a verificação são serviços one-shot, sem diretório de scripts; pedidos não precisa de seed de dados iniciais. Cada ticket é fechado com comentário que aponta o commit que o implementou, completando o rastro da especificação até o código.

## User Stories

1. Como aluno, quero criar um pedido pela borda REST, para ver o ciclo de vida começar em Criado.
2. Como aluno, quero consultar um pedido e acompanhar seu estado, para reconhecer o ciclo de vida como informação possuída por pedidos.
3. Como aluno, quero ver o pedido avançar para Validado quando o catálogo confirma a oferta, para ligar a chamada gRPC a uma transição de estado.
4. Como aluno, quero ver o pedido cancelado quando o catálogo responde que o produto não existe ou está indisponível, para entender que uma fronteira também protege o domínio.
5. Como aluno, quero ver a dependência falha sem alterar o estado do pedido, para distinguir indisponibilidade técnica de recusa de negócio.
6. Como aluno, quero ler o evento pedido criado no Kafka, para ver a criação como fato anunciado e não como desenho no papel.
7. Como aluno, quero que o evento esteja em JSON legível, para inspecioná-lo sem ferramentas de schema nesta etapa.
8. Como aluno, quero que pedidos não conheça o modelo do catálogo, para entender a camada anti-corrupção na prática.
9. Como instrutor, quero usar Java 21 de propósito, para discutir depois modernização com evidência em vez de reescrita especulativa.
10. Como instrutor, quero uma fatia demoável por ticket, para interromper a Live em qualquer ponto e mostrar um comportamento completo.
11. Como instrutor, quero usar os termos do glossário na interface e no material, para que a linguagem ubíqua apareça também no código e nos comandos.
12. Como revisor, quero verificar o serviço pela borda externa, para que o teste meça comportamento e não detalhes internos.
13. Como revisor, quero que a repetição da subida do laboratório não duplique dados, para que a verificação seja repetível.
14. Como mantenedor, quero composições separadas por responsabilidade, para ligar ou desligar plataforma e serviços sem editar um arquivo monolítico.
15. Como mantenedor, quero profiles para componentes opcionais, para que o caminho básico do laboratório continue leve.
16. Como mantenedor, quero o rastro SDD linkado em cada ticket, para apontar a origem de cada código escrito.
17. Como agente de IA, quero critérios verificáveis por ticket, para pré-construir o serviço sem inventar requirements além dos já decididos.
18. Como dono do produto, quero que nenhuma regra de catálogo ou pagamentos apareça em pedidos, para que as fronteiras continuem reais.
19. Como dono do produto, quero que a modernização futura seja uma decisão explícita, para que ninguém apresente o Java 21 como dívida a corrigir sem evidência.
20. Como mantenedor, quero que nada seja publicado neste degrau, para que a visibilidade e o Pages continuem sob decisão humana explícita.

## Implementation Decisions

- O segundo serviço implementado é pedidos. Pagamentos continua sem código neste spec.
- A stack segue o ADR-0003: Java 21 com Spring Boot, MySQL, REST, gRPC unário ao catálogo e eventos no Kafka em JSON. Java 21 é mantido de propósito como componente existente; modernização futura é tema do ADR-0009, não desta etapa.
- O contrato gRPC é o mesmo publicado pelo catálogo em `services/catalogo/proto/validacao.proto`. A definição é copiada para o serviço de pedidos como contrato publicado, sem biblioteca de domínio compartilhada.
- A camada `api` contém casos de uso e DTOs de input/output imutáveis; controllers e DTOs de request/response ficam na adaptação HTTP; o domínio permanece sem tipo de framework, banco ou mensageria, conforme o ADR-0009.
- As rotas `POST /pedidos`, `GET /pedidos/{id}` e `POST /pedidos/{id}/validacao` e os estados nomeados na resposta seguem o ADR-0010; nenhuma rota para `Concluído` é criada nesta etapa.
- A camada anti-corrupção traduz os códigos gRPC do catálogo para termos de pedidos, conforme o ADR-0012, sem leaking de `produto`, `disponivel` ou do proto para o agregado Pedido.
- Os eventos usam envelope CloudEvents 1.0 structured no tópico `dio.pedidos.v1`, com `type` derivado do fato de pedido, conforme o ADR-0013; o formato base continua JSON.
- Liquibase é o mecanismo único de migração, executado como serviço one-shot para o MySQL, conforme o ADR-0011.
- As imagens usam Java 21 e usuário não-root, com healthcheck pela borda HTTP, conforme o ADR-0014.
- Os testes seguem TDD com JUnit 5 nos casos de uso e nas traduções, conforme o ADR-0014; o one-shot do Compose permanece o seam externo de aceite.
- A verificação acontece no limite externo: chamadas REST, efeito observável no catálogo e leitura do tópico do Kafka, executadas por serviço one-shot. Não há assertiva sobre estrutura interna do serviço como critério de aceite.
- Cada ticket registrado aqui é fechado com comentário apontando o commit que o implementou. Spec, tickets e código formam o rastro SDD versionado.
- A página do site descreve apenas o que já foi implementado, com título em notação C4, resumo de 30 segundos, fundamentos recolhíveis e referências externas, e linka ADR-0003 e glossário.
- O conteúdo didático permanece em português; nomes técnicos, comandos e código permanecem em inglês.
- Nenhum remote, tag, mudança de visibilidade, Pages ou publicação de imagem é criado neste spec.

## Testing Decisions

- Há um seam principal: o limite externo do laboratório, exercitado por um serviço one-shot do Compose. Todo critério de aceite é observado por REST, pelo contrato gRPC do catálogo ou pelo Kafka.
- A criação e a consulta são verificadas pelo estado devolvido pela borda REST, sem inspecionar o banco diretamente.
- A validação é verificada nos quatro resultados acordados no ADR-0003: produto disponível, produto ausente, produto indisponível e dependência falha.
- O evento é verificado por um consumidor one-shot que lê o tópico e confere o fato publicado em JSON.
- A repetição da subida do laboratório é verificada pela migração aplicada duas vezes sem duplicar a tabela de pedidos; outras escritas didáticas podem coexistir sem falsar o verificador.
- Não há teste de detalhe interno como seam. Testes internos podem existir, mas não substituem a verificação pela borda.
- O build do site continua como seam secundário: verifica a página de narrativa de pedidos e as páginas dos ADRs 0001 a 0014, sem introduzir links quebrados.
- Os testes de caso de uso e de tradução usam fakes em memória, sem iniciar Spring, MySQL, Kafka ou gRPC.

## Out of Scope

- Implementação de pagamentos, incluindo webhook, banco, contratos e eventos.
- Autenticação, autorização, IDP, multi-tenancy e billing.
- Kubernetes, Cilium, ingress de produção, Backstage, AI Gateway, OpenFeature, Trivy, Falco, OPA e cert-manager.
- Avro, Apicurio e registro de schemas.
- Modernização do Java 21, OpenRewrite, mudança de versão de linguagem ou framework, e instalação de skill de modernização.
- Publicação de imagens no GHCR, criação de remote, tags de versão, mudança de visibilidade, GitHub Pages e geração de slides.
- Novos ADRs além dos já registrados: as decisões deste degrau estão no ADR-0003 e nos ADRs 0009 a 0014; este spec apenas as torna executáveis.

## Further Notes

- O PDF "Anatomia de uma Plataforma Enterprise" continua como fonte canônica da topologia; a topologia alvo não é o estado deste degrau.
- ADR-0003 é a origem das escolhas técnicas; o glossário é a origem dos significados dos termos usados nos tickets.
- A ordem dos tickets segue dependências reais: criação e consulta antes da validação, validação antes do evento, e os três antes da narrativa.
- Os ADRs 0009 a 0014 e os critérios adicionais desta fatia foram autorizados explicitamente pelo usuário em 2026-11-27; o rastro registra a autorização antes da implementação.
- O Java 21 é deliberadamente o estado atual do componente. A discussão de modernização futura usa o método evidence-first do artigo "How to choose the next safe step in application modernization" e fica registrada no ADR-0009, sem execução nesta etapa.

## Retrospectiva

Registro final do esforço, com lições para os próximos serviços e para o rastro SDD:

1. **O verificador one-shot do Compose é o critério de aceite, não o teste interno.** Os 19 testes Java cobriram casos de uso e traduções, mas a prova do ticket 03 só existiu quando o consumidor one-shot leu o tópico e a instância com broker inalcançável devolveu `503` sem evento. Manter essa separação evita confundir "teste verde" com "comportamento observável".
2. **Falha de dependência precisa de estado, não só de erro.** As revisões do ticket 02 fixaram o `200` idempotente na revalidação e o `404` para id inexistente; a do ticket 03 acrescentou o estado no `503` de publicação. Respostas de erro sem estado deixavam o aluno sem saber se o pedido mudou.
3. **Cada profile do Compose precisa ter um objetivo verificável.** `verificacao` existe para provar REST/gRPC e a falha do catálogo; `mensageria` existe para provar o evento e a falha do broker. O caminho básico permanece executável sem dependências opcionais. Na narrativa, a porta 8083 — não a 8081 — é a que publica.
4. **Texto de site é parte do sistema.** A página nova tornou falsa uma frase da página do catálogo que dizia que nenhum pedido consumia o contrato gRPC; a revisão Standards pegou a contradição, e agora o verificador do build proíbe as duas formas antigas. Páginas que descrevem o mesmo serviço em momentos diferentes precisam de asserções cruzadas.
5. **Asserção fraca é quase pior que asserção ausente.** A revisão Spec mostrou que procurar só a palavra `Concluído` deixaria passar uma rota nova, e que procurar só `Liquibase 5.0.4` não provaria migração única. As verificações agora procuram as frases que dizem o que não existe.
6. **Errar rápido dentro do contrato é melhor que esconder falha.** Status gRPC fora do contrato é relançado em vez de virar `DEPENDENCY_UNAVAILABLE`; `acks: all` e `enable.idempotence` ficaram de fora por ampliarem o ADR-0013. A próxima decisão de confiabilidade deve vir com ADR e evidência, não com configuração silenciosa.
7. **O rastro SDD fecha com commit, não com intenção.** Cada ticket tem implementação e fechamento com hash; a spec, o mapa e os tickets formam a sequência 01–04. A retro não muda o código nem inventa decisão: ela afina o ambiente para o próximo esforço.
