# Spec: Plataforma de Referência do Curso

Status: ready-for-agent

## Contexto do Produto

Esta plataforma é desenvolvida para um curso com foco em **Arquitetura Evolutiva, System Design, Arquitetura de Referência, Observabilidade e SRE**. Ela não é um exemplo acadêmico isolado: é um produto SaaS de referência, usado como laboratório para que decisões de arquitetura possam ser tomadas, registradas e revistas ao longo de Lives.

A motivação é que a maior parte do material de arquitetura mostra o desenho final de um sistema e esconde o caminho até ele. Aqui o caminho é o conteúdo: a plataforma começa simples e evolui, e cada virada vira um registro que pode ser apontado, discutido e comparado com a versão anterior. A arquitetura precisa ser agnóstica para que a lição não fique presa a uma nuvem ou a um fornecedor, e precisa trazer Inteligência Artificial como parte da conversa sobre observabilidade e operação.

Para que isso seja tangível, o produto precisa de componentes que sejam reconhecíveis por quem trabalha com SaaS. Catálogo, pedidos e pagamentos aparecem em praticamente qualquer aplicação comercial: são exemplos comuns o bastante para que o aluno reconheça o próprio sistema no laboratório, e diversos o bastante para exercitar fronteiras, persistência diferente, comunicação síncrona e assíncrona e observabilidade.

## Problem Statement

Antes de escolher linguagens, bancos ou contratos, falta registrar por que a plataforma existe e por que esses três componentes a compõem. Sem esse nível de produto, as decisões técnicas parecem arbitrárias: o aluno vê um grafo, um broker e um gateway sem entender a necessidade que os originou.

Também falta o degrau entre a motivação do curso e a especificação de cada domínio. Se pularmos direto para a implementação, a narrativa perde a virada em que um produto SaaS comum se torna o objeto de estudo da arquitetura evolutiva.

## Solution

Escrever e publicar o documento de produto da plataforma: contexto do curso, motivações e a necessidade de existir catálogo, pedidos e pagamentos como capacidades abrangentes de SaaS. Em seguida, registrar o ADR-0001 com o papel desses componentes no sistema — fronteiras e colaboração — como a primeira decisão de arquitetura decorrente do produto.

As decisões de domínio detalhadas ficam para o degrau seguinte. Este spec não implementa componentes nem define stack, contratos ou infraestrutura.

## User Stories

1. Como mantenedor do curso, quero registrar por que a plataforma existe, para que as decisões técnicas tenham origem explícita.
2. Como mantenedor, quero descrever o foco do curso em Arquitetura Evolutiva, System Design, Arquitetura de Referência, Observabilidade e SRE, para que o laboratório sirva a esses temas.
3. Como mantenedor, quero explicar que a plataforma evolui em vez de chegar pronta, para que a evolução seja o conteúdo e não um detalhe de entrega.
4. Como mantenedor, quero justificar a escolha de uma arquitetura agnóstica, para que o aprendizado não dependa de nuvem ou fornecedor específico.
5. Como mantenedor, quero incluir Inteligência Artificial entre os temas da plataforma, para que observabilidade e operação sejam discutidas no contexto atual.
6. Como aluno, quero reconhecer na plataforma componentes comuns a SaaS, para entender que a arquitetura se aplica ao meu trabalho.
7. Como aluno, quero entender por que catálogo, pedidos e pagamentos estão presentes, para não tratá-los como nomes arbitrários.
8. Como instrutor, quero um documento de produto que possa ser lido antes de qualquer decisão técnica, para abrir a Live pelo motivo e não pela solução.
9. Como instrutor, quero que o papel dos componentes seja registrado como primeira decisão de arquitetura, para poder apontar para ela ao longo da série.
10. Como revisor, quero que o documento de produto e o ADR estejam publicados no site, para que a fonte da narrativa seja a mesma para todos.

## Implementation Decisions

- O documento de produto é publicado no site e apresenta o contexto do curso, as motivações e a necessidade dos três componentes, nessa ordem.
- Os temas do curso são explicitados: Arquitetura Evolutiva, System Design, Arquitetura de Referência, Observabilidade e SRE.
- A plataforma é descrita como um produto SaaS de referência que evolui, não como um exemplo estático montado para uma aula.
- A agnosticidade em relação a nuvem e fornecedores aparece como decisão de produto, com Inteligência Artificial tratada como tema de observabilidade e operação.
- Catálogo, pedidos e pagamentos são justificados por serem capacidades abrangentes e comuns a uma grande quantidade de SaaS e por oferecerem um exemplo tangível ao aluno.
- O ADR-0001 registra o papel dos componentes e suas fronteiras, sem detalhar linguagens, bancos, contratos ou eventos.
- O conteúdo didático em português e os termos técnicos em inglês seguem a decisão já tomada na fundação.
- Nenhum componente é implementado neste spec; decisões de domínio pertencem ao degrau seguinte.

## Testing Decisions

- O seam é o build do site: o documento de produto e o ADR precisam estar legíveis no resultado publicado.
- O documento é considerado pronto quando um leitor sem contexto entende por que a plataforma existe e por que os três componentes estão presentes, sem precisar conhecer a implementação.
- O ADR é considerado pronto quando registra papel, fronteiras e colaboração dos componentes, deixando decisões técnicas para os ADRs de domínio.
- Não há testes de comportamento neste spec, pois nenhum componente é implementado aqui.

## Out of Scope

- Decisões técnicas de linguagem, banco, framework, contratos e eventos.
- Implementação em código dos componentes.
- Criação de artefatos de infraestrutura, migrações ou simulador.

## Further Notes

- O PDF "Anatomia de uma Plataforma Enterprise" é a fonte canônica da topologia e das três Lives.
- Este spec é o degrau entre a fundação do repositório e as especificações de domínio: o produto vem antes do domínio, e o domínio vem antes da implementação.
