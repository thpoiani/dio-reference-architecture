# 01: Contexto e motivações da plataforma no site

**What to build:** um aluno abre o site e encontra, antes de qualquer decisão técnica, por que esta plataforma existe. O texto apresenta o curso com foco em Arquitetura Evolutiva, System Design, Arquitetura de Referência, Observabilidade e SRE, explica que o laboratório é um produto SaaS de referência que evolui em vez de chegar pronto, e mostra que a arquitetura é agnóstica e trata Inteligência Artificial como tema de operação.

**Blocked by:** 01-fundacao 01 e 02 (Estrutura do repositório e site Docusaurus de pé; Verificação do build do site em integração contínua)

**Status:** ready-for-agent

- [x] A página de contexto está publicada no site e linkada a partir da abertura, com o build verificado
- [x] Os cinco temas do curso aparecem explicitamente: Arquitetura Evolutiva, System Design, Arquitetura de Referência, Observabilidade e SRE
- [x] A motivação central aparece: a evolução da plataforma é o conteúdo, não um detalhe de entrega
- [x] A agnosticidade em relação a nuvem e fornecedores é apresentada como decisão de produto
- [x] Inteligência Artificial aparece como tema de observabilidade e operação, sem prometer implementação nesta etapa
- [x] Nenhuma linguagem, banco, framework, contrato ou infraestrutura é decidido neste ticket

## Comments

- 2026-11-27: implementado no commit `3d02a04`. A página `/contexto` foi publicada e linkada a partir da abertura; o verificador do build passou a exigir os cinco temas, a evolução como conteúdo, a agnosticidade como decisão de produto e a IA como tema de operação sem implementação nesta etapa. Revisão nos eixos Standards e Spec aplicada antes do commit. Nenhuma escolha técnica de domínio foi feita e nada foi publicado.
