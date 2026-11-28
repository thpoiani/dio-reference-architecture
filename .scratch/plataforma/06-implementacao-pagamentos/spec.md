# Spec: Implementação de pagamentos

Status: closed

Bloqueado por: 03-dominios (ADR-0004 e glossário). Executado depois de 05-implementacao-pedidos para que a narrativa evolutiva mostre o terceiro contexto entrando em execução.

## Contexto do Produto

Pagamentos é o terceiro Contexto delimitado a sair do papel. A especificação de produto fixou o resultado do provedor como informação recebida, o webhook como ponto de entrada e os fatos `pagamento-aprovado` e `pagamento-falhado` como contratos expostos. O ADR-0004 escolheu Python com FastAPI, webhook simulado, eventos no Kafka em JSON, DDD tático e regras financeiras complexas fora de escopo; o glossário deu significado único a pagamento, resultado do provedor e eventos de pagamento. Falta o comportamento observável: um serviço que rode no laboratório, reconheça o resultado recebido e o anuncie sem conhecer pedidos.

Pagamentos entra **isolado**. Ele não consome `pedido-criado`, não conclui pedidos e não consulta catálogo. O evento de pedido criado continua sem consumidor neste degrau, exatamente como registrado na narrativa de pedidos. A fronteira com o provedor é simulada: o laboratório controla o resultado para estudar o ponto de entrada e a publicação, não para modelar um sistema financeiro.

O Postgres entra com replicação lógica **preparada**, não com CDC implementado. A configuração de `wal_level`, os parâmetros de replicação e `REPLICA IDENTITY FULL` deixam o caminho pronto para um conector futuro; nenhum Debezium, Kafka Connect, slot de replicação ou tópico de mudanças é criado agora. Essa distinção é conteúdo didático: preparar não é executar.

## Problem Statement

Hoje existem duas decisões de domínio e dois serviços rodando, mas pagamentos ainda é texto. O aluno lê webhook, eventos de aprovação e falha e repositório próprio sem conseguir chamá-los. Também falta um terceiro modelo de persistência: o laboratório tem grafo e MySQL, mas não mostra como um contexto isolado possui seu estado em Postgres nem como um banco pode ser preparado para CDC sem transformar o degrau em uma aula de replicação.

Sem pagamentos executável, a série termina com pedidos publicando um evento que ninguém consome e sem um exemplo de fronteira com um sistema externo. Isso deixa a topologia alvo no papel e enfraquece a narrativa evolutiva.

## Solution

Implementar pagamentos em quatro fatias verticais curtas, verificáveis no limite externo do laboratório: webhook simulado com reconhecimento e consulta, publicação dos eventos no Kafka, preparação do Postgres para CDC e, por fim, a página do site que registra o estado implementado. Cada fatia atravessa persistência, domínio, borda e verificação; nenhuma entrega fica presa a uma camada isolada.

O laboratório usa Compose com `include:` no arquivo raiz e composição separada em `services/pagamentos/compose.yaml`. Migração e verificações são serviços one-shot, sem diretório de scripts. Cada ticket é fechado com comentário apontando o commit que o implementou, completando o rastro da especificação até o código.

## User Stories

1. Como aluno, quero enviar o resultado do provedor por um webhook simulado, para ver a fronteira com um sistema externo sem depender de credenciais.
2. Como aluno, quero receber `201` na primeira chamada e `200` na repetição do mesmo `eventoId`, para entender idempotência como comportamento observável.
3. Como aluno, quero consultar o resultado reconhecido por `GET /pagamentos/{id}`, para acompanhar a fatia sem inspecionar o banco.
4. Como aluno, quero ver `400` para payload inválido, para reconhecer que a borda protege o domínio.
5. Como aluno, quero ler `pagamento-aprovado` e `pagamento-falhado` no Kafka, para ver os dois fatos exigidos pelo produto.
6. Como aluno, quero que o evento esteja em CloudEvents 1.0 com JSON legível, para comparar com catálogo e pedidos sem ferramentas de schema.
7. Como aluno, quero ver `503` com nenhum evento no tópico quando o broker falha, para distinguir falha técnica de resultado reconhecido.
8. Como aluno, quero ver o Postgres com replicação lógica preparada, para entender a diferença entre preparar um cenário de CDC e executá-lo.
9. Como instrutor, quero manter pagamentos isolado, para não transformar `pedido-criado` em uma dependência que o ADR-0004 não decidiu.
10. Como instrutor, quero usar Python com FastAPI de propósito, para mostrar um terceiro runtime no laboratório sem criar regra financeira.
11. Como instrutor, quero uma fatia demoável por ticket, para interromper a Live em qualquer ponto e mostrar um comportamento completo.
12. Como instrutor, quero usar os termos do glossário na interface e no material, para que a linguagem ubíqua apareça também na borda.
13. Como revisor, quero verificar o serviço pela borda externa, para que o teste meça comportamento e não detalhes internos.
14. Como revisor, quero que a repetição da subida e do webhook não duplique resultados, para que a verificação seja repetível.
15. Como mantenedor, quero composições separadas por responsabilidade, para ligar ou desligar plataforma e serviços sem editar um arquivo monolítico.
16. Como mantenedor, quero profiles para componentes opcionais, para que o caminho básico do laboratório continue leve.
17. Como mantenedor, quero o rastro SDD linkado em cada ticket, para apontar a origem de cada código escrito.
18. Como agente de IA, quero critérios verificáveis por ticket, para pré-construir o serviço sem inventar requirements além dos já decididos.
19. Como dono do produto, quero que nenhuma regra de pedidos ou catálogo apareça em pagamentos, para que a fronteira continue real.
20. Como mantenedor, quero que nada seja publicado neste degrau, para que visibilidade e Pages continuem sob decisão humana explícita.

## Implementation Decisions

- O terceiro serviço implementado é pagamentos. Nenhum consumidor de `pedido-criado` é criado neste spec.
- A stack segue o ADR-0004: Python com FastAPI, webhook simulado, eventos no Kafka em JSON e DDD tático. Regras financeiras complexas ficam fora.
- A camada `api` contém casos de uso e DTOs imutáveis; `domain` contém o agregado e as portas; FastAPI, psycopg e o cliente Kafka ficam em `infra`, conforme ADR-0015.
- O contrato `POST /webhooks/pagamentos`, a resposta `201`/`200`, o `400`, o `503`, a consulta de apoio e os fatos publicados seguem o ADR-0016.
- PostgreSQL 17 é o banco de pagamentos, com Liquibase `5.0.4` como mecanismo único de migração, aplicado por serviços one-shot, sem seed e sem porta publicada, conforme ADR-0017.
- `wal_level=logical`, parâmetros de replicação e `REPLICA IDENTITY FULL` são preparação para CDC; nenhum conector, slot ou tópico de mudanças é criado, conforme ADR-0017.
- Os eventos usam CloudEvents 1.0 structured no tópico `dio.pagamentos.v1`, com `type` derivado do fato, conforme ADR-0018; o formato base continua JSON e não há schema registry.
- O runtime é Python 3.14 em `pyproject.toml`, Docker e CI; as dependências são fixadas nos requisitos, conforme ADR-0018.
- Os testes seguem TDD com pytest nos casos de uso e nas traduções, com fakes em memória; o one-shot do Compose permanece o seam externo de aceite, conforme ADR-0018.
- A verificação acontece no limite externo: chamadas HTTP, leitura do tópico do Kafka e leitura da configuração do Postgres por serviços one-shot. Não há assertiva sobre estrutura interna do serviço como critério de aceite.
- Cada ticket registrado aqui é fechado com comentário apontando o commit que o implementou. Spec, tickets e código formam o rastro SDD versionado.
- A página do site descreve apenas o que já foi implementado, com título em notação C4, resumo de 30 segundos, fundamentos recolhíveis e referências externas, e linka ADR-0004, ADRs 0015–0018 e glossário.
- O conteúdo didático permanece em português; nomes técnicos, comandos e código permanecem em inglês.
- Nenhum remote, tag, mudança de visibilidade, Pages ou publicação de imagem é criado neste spec.

## Testing Decisions

- Há um seam principal: o limite externo do laboratório, exercitado por serviços one-shot do Compose. Todo critério de aceite é observado por HTTP, pelo tópico do Kafka ou pela configuração do Postgres.
- O webhook é verificado pelo `201` da primeira chamada, pelo `200` da repetição com o mesmo `eventoId`, pelo `400` de payload inválido e pelo `GET /pagamentos/{id}` sem inspecionar o banco.
- Os eventos são verificados por um consumidor one-shot que lê o tópico e confere envelope, `type`, `source` e `data` em JSON.
- A falha do broker é verificada pelo `503` e pela ausência de evento; a repetição do mesmo `eventoId` após a falha deve publicar.
- A preparação para CDC é verificada por leitura de `pg_settings` e `pg_class`, sem consumer de replicação e sem conector.
- A repetição da subida do laboratório é verificada pela migração aplicada duas vezes sem duplicar a tabela de pagamentos.
- Não há teste de detalhe interno como seam. Testes internos podem existir, mas não substituem a verificação pela borda.
- O build do site continua como seam secundário: verifica a página de narrativa de pagamentos e as páginas dos ADRs 0001 a 0018, sem introduzir links quebrados. Como o Mermaid é renderizado no cliente, o verificador lê também a fonte da página para conferir o diagrama e o título C4: isso é estrutura do documento, não assertiva sobre o serviço.
- A página de narrativa é conferida contra componentes ainda não implementados, para que CDC, consumo de eventos, borda de rede, autenticação, Kubernetes, observabilidade e agente de IA não apareçam como prontos.

## Out of Scope

- Implementação de CDC com Debezium, Kafka Connect, slots de replicação, tópicos de mudança ou transformações de linha.
- Consumo de `pedido-criado`, conclusão de pedidos e qualquer contrato síncrono entre pagamentos e pedidos.
- Regras financeiras complexas: impostos, conciliação bancária, estornos, valores ou moedas.
- Autenticação, autorização, IDP, multi-tenancy e billing.
- Kubernetes, Cilium, ingress de produção, Backstage, AI Gateway, OpenFeature, Trivy, Falco, OPA e cert-manager.
- Avro, Apicurio e registro de schemas.
- Publicação de imagens no GHCR, criação de remote, tags de versão, mudança de visibilidade, GitHub Pages e geração de slides.
- Novos ADRs além dos já registrados: as decisões deste degrau estão no ADR-0004 e nos ADRs 0015 a 0018; este spec apenas as torna executáveis.

## Further Notes

- O PDF "Anatomia de uma Plataforma Enterprise" continua como fonte canônica da topologia; a topologia alvo não é o estado deste degrau.
- ADR-0004 é a origem das escolhas técnicas de domínio; o glossário é a origem dos significados dos termos usados nos tickets.
- A ordem dos tickets segue dependências reais: webhook e persistência antes de eventos, eventos antes da preparação observável de CDC, e os três antes da narrativa.
- A criação dos ADRs 0015 a 0018, o uso de Postgres e a preparação de CDC sem execução foram autorizados explicitamente pelo usuário em 2026-11-27; a linha de base deste spec registra a autorização antes da implementação.

## Retrospectiva

Registro final do esforço, com lições para o próximo degrau e para o rastro SDD:

1. **O verificador one-shot continua sendo o critério de aceite.** Os 16 testes pytest cobriram casos de uso e traduções com fakes, mas a prova dos tickets 01 a 03 só existiu quando os serviços one-shot do Compose chamaram a borda REST, leram o tópico do Kafka e consultaram `pg_settings` e `pg_class`. Teste interno verde não substitui comportamento observável.
2. **Idempotência é propriedade do banco, não da sequência de chamadas.** `INSERT ... ON CONFLICT (evento_id) DO NOTHING` decide a primeira e a repetição com o mesmo `eventoId` no mesmo statement. Uma leitura seguida de escrita deixaria duas requisições concorrentes criando registros diferentes; a revisão manteve essa distinção explícita na narrativa.
3. **Falha de publicação precisa de estado e de limpeza.** O `503` do ADR-0016 carrega `resultado`, e a remoção compensatória desfaz o registro criado na tentativa. A revisão Spec mostrou que purgar o produtor era necessário: sem isso, uma mensagem pendente poderia chegar ao tópico depois da remoção. A repetição do mesmo `eventoId` voltou a publicar uma vez.
4. **Preparar CDC não é executá-lo.** `wal_level=logical`, parâmetros positivos e `REPLICA IDENTITY FULL` ficaram observáveis, enquanto o verificador confirma ausência de slot, publicação e dependência de conector no caminho básico. A revisão ampliou o scan de `image`, `build` e `depends_on` para ambiente, comando, entrypoint, volumes e extensão, e passou a provar que a identidade de replica vem do Liquibase.
5. **Isolamento é uma decisão que precisa de guarda.** Pagamentos não consome `pedido-criado`, não chama pedidos nem catálogo e não implementa regra financeira. Isso vale para o código, para a página e para o verificador do build: nenhuma dessas superfícies pode transformar a fronteira do ADR-0004 em integração implícita.
6. **Texto de site é parte do sistema.** A página nova tornou falsas frases das páginas de catálogo, pedidos e da abertura que diziam que pagamentos não estava implementado. As revisões pegaram as contradições e o verificador agora exige os links entre os três domínios, as negações presentes na página e a ausência das formas antigas; uma asserção frágil deixaria a regressão passar.
7. **As revisões Standards e Spec antes do commit pagaram o rastro.** Elas ajustaram a contagem exata de eventos por pedido, a purga do publicador, a procedência da identidade de replica, o link da abertura e as guardas contra frases obsoletas. Cada ticket terminou com implementação e fechamento apontando hashes, sem tag, remote, Pages ou publicação.
8. **O próximo degrau começa com uma decisão nova, não com continuação automática.** CDC, consumo dos eventos de pagamentos, borda de rede e observabilidade seguem fora desta entrega. Executar CDC exigirá ADR próprio para conector, formato de mudança e reconciliação com os eventos do ADR-0016; publicar o site e criar tags continuam sob autorização explícita.
