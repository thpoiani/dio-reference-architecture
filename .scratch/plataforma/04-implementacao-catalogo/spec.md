# Spec: Implementação do catálogo

Status: ready-for-agent

Bloqueado por: 03-dominios (ADR-0002 e glossário)

## Contexto do Produto

O catálogo é o primeiro Contexto delimitado a sair do papel. A especificação de produto fixou Produto, Categoria e Produto relacionado como conhecimento possuído; o ADR-0002 registrou Node.js com NestJS, Neo4j, consulta REST, validação gRPC unária, eventos de produto no Kafka em JSON e Liquibase como mecanismo único de migração; o glossário deu significado único a esses termos. Falta o comportamento observável: um serviço que rode no laboratório e responda pelas bordas já decididas.

O serviço será pré-construído por IA a partir destes tickets, com rastro SDD versionado. O rastro não é detalhe de processo: sem ele, a implementação apareceria pronta e a narrativa evolutiva perderia a virada entre decidir e executar.

## Problem Statement

Hoje existem decisões registradas, mas nada executável. O aluno lê REST, gRPC, eventos e grafo como texto, e não consegue ligar cada escolha a um comportamento que possa ver funcionando. Também não há um laboratório reproduzível: subir o serviço exige decidir na hora como persistir, migrar, semear e observar, o que transformaria a aula em uma sessão de troubleshooting de ambiente.

Sem um primeiro serviço completo, os próximos contextos não têm referência de fronteira. Pedidos e pagamentos seriam implementados sem um exemplo rodando de como um Contexto delimitado expõe suas bordas e publica seus Eventos.

## Solution

Implementar o catálogo como uma sequência de fatias verticais curtas, cada uma verificável no limite externo do laboratório: primeiro a consulta de Produtos e Produtos relacionados, depois a validação unária consumida por Pedidos, depois os Eventos de produto no Kafka e, por fim, a página do site que registra o estado implementado. Cada fatia atravessa persistência, domínio, borda e verificação; nenhuma entrega fica presa a uma camada isolada.

O laboratório é reproduzido por Compose com composições separadas por responsabilidade de serviço e de plataforma. Migração e seed são serviços one-shot, e a verificação também roda como serviço one-shot, sem diretório de scripts. Cada ticket é fechado com um comentário que aponta o commit que o implementou, completando o rastro da especificação até o código.

## User Stories

1. Como aluno, quero ver o catálogo rodando, para ligar a decisão do ADR-0002 a um comportamento que eu possa observar.
2. Como aluno, quero consultar Produtos e Produtos relacionados por REST, para reconhecer o grafo como consequência do relacionamento e não como moda tecnológica.
3. Como aluno, quero ver a migração e o seed executados como serviços one-shot, para reproduzir o laboratório sem passos manuais escondidos.
4. Como aluno, quero subir o laboratório com um único comando, para gastar o tempo da Live com arquitetura e não com configuração de ambiente.
5. Como aluno, quero chamar a validação unária do catálogo, para entender como um Contexto delimitado responde a Pedidos sem conhecer o modelo de Pedidos.
6. Como aluno, quero ver respostas diferentes para produto existente, produto ausente, produto indisponível e dependência falha, para entender por que códigos explícitos importam.
7. Como aluno, quero ler os Eventos de produto no Kafka, para ver a comunicação assíncrona como fato publicado e não como desenho no papel.
8. Como aluno, quero que os eventos estejam em JSON legível, para inspecioná-los sem ferramentas de schema nesta etapa.
9. Como aluno, quero que o laboratório aceite uma operação didática de escrita no catálogo, para poder provocar os eventos sem depender de outro serviço.
10. Como instrutor, quero uma fatia demoável por ticket, para interromper a Live em qualquer ponto e mostrar um comportamento completo.
11. Como instrutor, quero usar os termos do glossário na interface e no material, para que a linguagem ubíqua apareça também no código e nos comandos.
12. Como instrutor, quero registrar no site o que passou a existir, para que a narrativa evolua junto com a implementação sem revelar decisões futuras.
13. Como revisor, quero verificar o serviço pela borda externa, para que o teste meça comportamento e não detalhes internos.
14. Como revisor, quero que a repetição da migração e do seed não duplique dados, para que a verificação seja repetível.
15. Como mantenedor, quero composições separadas por responsabilidade, para ligar ou desligar plataforma e serviços sem editar um arquivo monolítico.
16. Como mantenedor, quero profiles para componentes opcionais, para que o caminho básico do laboratório continue leve.
17. Como mantenedor, quero o rastro SDD linkado em cada ticket, para apontar a origem de cada código escrito.
18. Como agente de IA, quero critérios verificáveis por ticket, para pré-construir o serviço sem inventar requirements além dos já decididos.
19. Como dono do produto, quero que nenhuma regra de Pedidos ou Pagamentos apareça no catálogo, para que as fronteiras continuem reais.
20. Como mantenedor, quero que nada seja publicado neste degrau, para que a visibilidade e o Pages continuem sob decisão humana explícita.

## Implementation Decisions

- O primeiro serviço implementado é o catálogo. Pedidos e pagamentos continuam sem código neste spec.
- A stack segue o ADR-0002: Node.js com NestJS, Neo4j, consulta REST, validação gRPC unária e publicação de eventos no Kafka em JSON. Avro com registro de schemas continua fora.
- O laboratório usa Compose com `include:` no arquivo raiz e composições separadas por responsabilidade de serviço e de plataforma. A versão mínima exigida é Compose 2.20.3.
- Componentes opcionais ficam atrás de profiles. O caminho básico sobe o necessário para a consulta e a validação; os Eventos usam o profile de mensageria.
- Não há diretório de scripts no laboratório. Migração, seed e verificação são serviços one-shot do Compose.
- Liquibase é o mecanismo único de migração, inclusive para o grafo, por meio da extensão mantida pela comunidade; a imagem do Neo4j inclui essa extensão.
- Para tornar os Eventos observáveis, o laboratório aceita uma operação didática de escrita no catálogo: incluir produto, atualizar produto e alterar Produto relacionado. Essa operação é meio de demonstração, não nova exigência de produto.
- O domínio adota Domain-Driven Design tático com agregados e repositórios próprios, sem biblioteca de domínio compartilhada com os outros contextos.
- A camada `api` contém casos de uso e DTOs de entrada e saída imutáveis; controllers, validação de request e DTOs de request/response ficam em `infra/http`, conforme ADR-0005. Nenhum tipo de infraestrutura atravessa para `api` ou `domain`.
- Os eventos usam envelope CloudEvents 1.0 em modo structured e o tópico `dio.catalogo.produto.v1`, conforme ADR-0006; o formato base continua JSON.
- As imagens usam runtime distroless nonroot com Node 26, conforme ADR-0007; healthchecks sem shell são executados pelo próprio `node`.
- Os testes seguem TDD nos seams de caso de uso e adaptador HTTP, com `node:test`, conforme ADR-0008; o one-shot do Compose permanece o seam externo de aceite.
- A verificação acontece no limite externo: chamadas REST e gRPC e leitura do tópico do Kafka, executadas por serviço one-shot. Não há assertiva sobre estrutura interna do serviço como critério de aceite.
- Cada ticket registrado aqui é fechado com comentário apontando o commit que o implementou. Spec, tickets e código formam o rastro SDD versionado.
- A página do site descreve apenas o que já foi implementado, com título em notação C4, resumo de 30 segundos, fundamentos recolhíveis e referências externas, e linka ADR-0002 e glossário.
- O conteúdo didático permanece em português; nomes técnicos, comandos e código permanecem em inglês.
- Nenhum remote, tag, mudança de visibilidade, Pages ou publicação de imagem é criado neste spec.

## Testing Decisions

- Há um seam principal: o limite externo do laboratório, exercitado por um serviço one-shot do Compose. Todo critério de aceite é observado por REST, gRPC ou Kafka.
- A consulta é verificada pelo retorno de um Produto e de seu Produto relacionado já semeados, sem inspecionar o banco diretamente.
- A validação é verificada nos quatro resultados acordados: produto existente e disponível, produto ausente, produto indisponível e dependência falha.
- Os Eventos são verificados por um consumidor one-shot que lê o tópico e confere os fatos publicados em JSON.
- A repetição da subida do laboratório é verificada pela unicidade de cada Produto semeado; outras escritas didáticas podem coexistir sem falsar o verificador.
- Não há teste de detalhe interno como seam. Testes internos podem existir, mas não substituem a verificação pela borda.
- Prior art: o verificador do site lê o resultado publicado em vez de inspecionar a implementação; o mesmo princípio é aplicado aqui ao resultado do Compose.
- O build do site continua como seam secundário: verifica a abertura, a página de narrativa do catálogo implementado e as páginas dos ADRs 0001 a 0008, sem introduzir links quebrados. Como o Mermaid é renderizado no cliente e não aparece no HTML estático, o verificador lê também a fonte da página para conferir o diagrama e o título C4: isso é estrutura do documento, não assertiva sobre o serviço, e não substitui o seam externo do Compose. A página de narrativa também é conferida contra tecnologias reservadas a contextos ainda não implementados, para que nada apareça como pronto.

## Out of Scope

- Implementação de pedidos e pagamentos, incluindo seus bancos, contratos e eventos.
- Autenticação, autorização, IDP, multi-tenancy e billing.
- Kubernetes, Cilium, ingress de produção, Backstage, AI Gateway, OpenFeature, Trivy, Falco, OPA e cert-manager.
- Avro, Apicurio e registro de schemas.
- Publicação de imagens no GHCR, criação de remote, tags de versão, mudança de visibilidade, GitHub Pages e geração de slides.
- Novos ADRs além dos já registrados: as decisões deste degrau estão no ADR-0002 e nos ADRs 0005 a 0008; este spec apenas as torna executáveis.

## Further Notes

- O PDF "Anatomia de uma Plataforma Enterprise" continua como fonte canônica da topologia; a topologia alvo não é o estado deste degrau.
- ADR-0002 é a origem das escolhas técnicas; o glossário é a origem dos significados dos termos usados nos tickets.
- A ordem dos tickets segue dependências reais: consulta antes de validação, validação e consulta antes de eventos, e os três antes da narrativa.
- Os ADRs 0005 a 0008 e os critérios adicionais do ticket 03 (CloudEvents, separação `api`/`infra`, distroless e TDD) foram autorizados explicitamente pelo usuário em 2026-11-27; a linha de base deste spec foi atualizada para registrar essa autorização, não para criar requisitos depois da implementação.
- A fatia final do site (página em notação C4 com o estado implementado) pertence ao ticket 04 e foi autorizada explicitamente pelo usuário em 2026-11-27, depois das revisões dos tickets 01 a 03; a linha de base deste spec registra essa autorização.
