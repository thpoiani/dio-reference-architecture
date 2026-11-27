# Spec: Domínios da Plataforma

Status: ready-for-agent

## Contexto do Produto

O spec do curso registrou por que a plataforma existe e por que catálogo, pedidos e pagamentos a compõem. O ADR-0001 registrou o papel de cada um e suas fronteiras. Falta agora o nível de domínio: o que cada componente precisa fazer pelo produto, quais dados são seus, quais eventos publica e quais contratos expõe.

Cada domínio é tratado como um contexto delimitado com linguagem própria. A especificação é escrita como necessidade de produto — responsabilidade de negócio, informação possuída, comportamento esperado e interação com os outros domínios — e só depois traduzida em decisão técnica registrada no ADR correspondente. O objetivo não é explicar o domínio ao aluno, mas fixar o que o produto exige dele antes de escrever código.

## Problem Statement

Sem especificações de domínio, as decisões técnicas dos componentes ficam sem origem: o grafo do catálogo, o relacional dos pedidos e o webhook de pagamentos aparecem como escolhas de linguagem ou de moda, e não como resposta a uma necessidade. Também não há um lugar onde eventos e contratos sejam definidos como parte do produto, antes de virarem arquivos de código.

## Solution

Escrever uma especificação de produto para cada domínio — catálogo, pedidos e pagamentos — e registrar sua decisão técnica em um ADR isolado: 0002 para catálogo, 0003 para pedidos e 0004 para pagamentos. Cada especificação responde pelo que o domínio é responsável, quais dados possui, quais eventos publica e quais contratos expõe. A linguagem ubíqua dos três contextos é consolidada depois, a partir desses documentos.

Este spec não implementa os domínios. Define o que o produto exige deles e registra as decisões tomadas.

## User Stories

1. Como dono do produto, quero definir o que cada domínio faz antes de escolher como implementá-lo, para que a tecnologia sirva à necessidade.
2. Como dono do produto, quero que cada domínio possua seus dados, para que as fronteiras sejam reais e não apenas nomes de pastas.
3. Como dono do produto, quero saber quais eventos cada domínio publica, para que a comunicação assíncrona faça parte da definição do produto.
4. Como dono do produto, quero saber quais contratos cada domínio expõe, para que a interação entre contextos seja explícita.
5. Como aluno, quero ver um domínio de catálogo com produtos, categorias e relacionamentos, para entender por que um grafo resolve esse caso.
6. Como aluno, quero ver um domínio de pedidos com ciclo de vida e validação no catálogo, para entender fronteira e camada anti-corrupção.
7. Como aluno, quero ver um domínio de pagamentos com webhook do provedor e resultado reconciliado, para entender um caso comum de SaaS sem regras financeiras complexas.
8. Como instrutor, quero um ADR isolado por domínio, para poder apontar para cada decisão sem misturar os três.
9. Como mantenedor, quero que a linguagem ubíqua seja derivada dos domínios, para que os termos tenham origem no produto.
10. Como revisor, quero que as especificações e os ADRs estejam publicados no site, para que a definição do produto seja a mesma para todos.

## Implementation Decisions

- Cada domínio recebe uma especificação de produto própria e, depois dela, um ADR isolado: catálogo em 0002, pedidos em 0003 e pagamentos em 0004.
- A sequência é obrigatória: a especificação de produto vem primeiro, sem decisão técnica; o ADR vem depois, bloqueado pela especificação; a implementação em código pertence a specs posteriores, bloqueados pelo ADR correspondente.
- O domínio de catálogo é responsável por produtos, categorias e produtos relacionados, com contrato REST de consulta, contrato gRPC de validação consumido por pedidos e eventos de produto. Neo4j aparece como consequência do relacionamento entre produtos, não como ponto de partida.
- O domínio de pedidos é responsável pelo ciclo de vida do pedido, com contrato REST de criação e consulta, validação síncrona no catálogo por gRPC como camada anti-corrupção e evento de pedido criado. MySQL aparece como consequência da natureza do ciclo de vida.
- O domínio de pagamentos é responsável por receber o resultado do provedor via webhook simulado e publicar pagamento aprovado ou falhado. Regras financeiras complexas ficam fora por decisão de escopo didático.
- Os três domínios adotam Domain-Driven Design tático em seus próprios contextos, sem biblioteca de domínio compartilhada.
- JSON é o formato base dos eventos; Avro com registro de schemas fica como discussão e módulo bônus, não como definição do produto neste degrau.
- Liquibase é o mecanismo único de migração registrado no ADR do catálogo, com a ressalva de que o suporte a Neo4j é extensão mantida pela comunidade e exige imagem com a extensão instalada.
- O glossário é derivado das três especificações e contém apenas termos cuja decisão já foi tomada.
- Este spec não cria arquivos de contrato versionados, não aplica migrações e não implementa serviços.

## Testing Decisions

- O seam é o build do site: as especificações de produto, os ADRs e o glossário precisam estar legíveis no resultado publicado.
- Uma especificação de domínio é considerada pronta quando um leitor sem contexto entende a responsabilidade de negócio, os dados possuídos, os eventos publicados e os contratos expostos.
- O ADR é considerado pronto quando a decisão técnica aparece como resposta à necessidade descrita na especificação, com alternativas e motivos, e nenhum código é escrito nele.
- O glossário é considerado coerente quando cada termo pertence a um domínio e não contradiz as especificações que o originaram.
- Não há testes de comportamento neste spec, pois nenhum domínio é implementado aqui.

## Out of Scope

- Implementação em código dos três domínios e de sua estrutura Domain-Driven Design.
- Criação de arquivos de contrato versionados, migrações aplicadas e artefatos de infraestrutura.
- ADRs de plataforma, que pertencem a degraus posteriores da narrativa.

## Further Notes

- O PDF "Anatomia de uma Plataforma Enterprise" é a fonte canônica da topologia e das decisões de comunicação.
- A ordem dos ADRs acompanha a ordem das decisões: papel dos componentes, depois um ADR por domínio.
