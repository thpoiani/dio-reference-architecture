# Spec: Fundação do Repositório

Status: ready-for-agent

Título da série: **Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial**

## Problem Statement

A série precisa de um único endereço onde o aluno encontre, antes de qualquer decisão técnica, o que será construído e por quê. Hoje o repositório está recém-iniciado: não há estrutura de conteúdo, não há site e não há um ponto de entrada que apresente o título da série, a topologia da plataforma e a direção da narrativa.

Começar pelos componentes faria o aluno entrar em um repositório de código sem contexto. Começar por contratos ou Compose seria decidir detalhes antes de haver um lugar para explicá-los. A fundação deve existir primeiro, com escopo estrito: estrutura do repositório e site publicável.

## Solution

Criar a estrutura mínima do repositório e um site Docusaurus buildável na raiz. A abertura traz o título da série, a topologia do artefato e a agenda das Lives, segue o padrão de leitura em camadas — resumo de 30 segundos, fundamentos recolhíveis e aprofundamento com referências externas — e reserva o caminho dos slides no mesmo site, sem gerá-los agora.

Um workflow de integração contínua garante que o site builda em cada mudança. A decisão de como a plataforma será implementada ainda não pertence a este spec.

## User Stories

1. Como aluno, quero abrir o README e ver o título da série e entender em poucos minutos o que é a plataforma de referência, para saber onde estou.
2. Como aluno, quero um único site com o material, para não precisar procurar informação em vários lugares.
3. Como aluno iniciante, quero um resumo de 30 segundos no início da página, para decidir se preciso aprofundar.
4. Como aluno iniciante, quero blocos de fundamentos recolhíveis, para acompanhar termos como rede, borda e evento sem sair da página.
5. Como aluno sênior, quero pular os fundamentos sem perder o fio da narrativa, para não gastar tempo com o que já sei.
6. Como aluno sênior, quero blocos de aprofundamento com links para documentação de primeira linha, para ir além do que cabe na Live.
7. Como aluno, quero ver a topologia alvo do PDF da DIO já na abertura, para saber para onde a série está indo.
8. Como aluno, quero links para cursos, bootcamps e trilhas da DIO relacionados ao tema, para me aprofundar depois.
9. Como aluno, quero que o conteúdo didático esteja em português, para acompanhar a Live no meu idioma.
10. Como instrutor, quero que o site siga o branding da DIO, para o material ser reconhecível como conteúdo oficial.
11. Como instrutor, quero que os slides de abertura tenham um caminho reservado no mesmo site, para haver um único endereço de referência quando existirem.
12. Como revisor, quero que o build do site seja verificado em integração contínua, para quebrar cedo um conteúdo inválido ou um link de navegação torto.
13. Como mantenedor, quero um arquivo de exemplo de variáveis de ambiente e um ignore adequado, para que o repositório não acumule segredos ou artefatos locais.
14. Como mantenedor, quero o repositório privado durante a construção, para controlar o momento de publicação.
15. Como mantenedor, quero abrir o repositório publicamente antes de ligar o Pages, para que o site funcione no plano disponível.

## Implementation Decisions

- O título da série aparece no README e na abertura do site: "Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial".
- A fundação limita-se à estrutura do repositório e ao site Docusaurus. A decisão de como implementar a plataforma virá quando ela for tomada.
- O Docusaurus fica na raiz do futuro GitHub Pages; os slides serão servidos em um caminho separado do mesmo site, sem deploy independente. O caminho é reservado agora, mas nenhum slide é gerado neste spec.
- O conteúdo didático é escrito em português. Nomes técnicos, comandos e código permanecem em inglês.
- Cada capítulo adota o padrão de progressão: resumo de 30 segundos, fundamentos em bloco recolhível e aprofundamento com referências externas. As referências incluem DIO, AWS Well-Architected, CNCF, Martin Fowler e Mark Richards.
- A página de abertura usa o PDF "Anatomia de uma Plataforma Enterprise" como fonte canônica da topologia e das três Lives, com as datas previstas de apresentação e Lives.
- O material de apoio com CTAs permanece fora do repositório público; apenas links públicos de trilhas da DIO aparecem no texto.
- Nenhum remote é criado e nada é publicado sem autorização explícita. A mudança de visibilidade de privado para público é uma ação humana, fora dos tickets.
- Este spec não registra decisões sobre componentes, contratos, redes ou infraestrutura.

## Testing Decisions

- O seam desta etapa é o build do site: ele é o comportamento externo verificável e o único ponto de teste necessário.
- Um site é considerado pronto quando o build termina sem erro, o título da série aparece na abertura e as páginas de navegação estão presentes no resultado.
- A verificação em integração contínua usa o mesmo comando de build local, para que o aluno possa reproduzir o resultado fora do CI.
- Não há prior art neste repositório por ser um projeto novo. Este padrão de build como seam será reutilizado pelos specs de documentação seguintes.

## Out of Scope

- Decisões técnicas sobre os componentes da plataforma.
- Criação de remote, mudança de visibilidade do repositório e ativação do GitHub Pages.
- Geração efetiva dos slides de abertura; apenas o caminho é reservado.

## Further Notes

- O PDF do artefato e a planilha de CTAs são as fontes de conteúdo; a planilha não entra no repositório público.
- Datas previstas: apresentação em 07/12 e Lives em 08, 14 e 16/12 às 19h. A fundação precisa estar pronta antes de qualquer implementação.
