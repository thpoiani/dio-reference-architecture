# 02: Necessidade de produto dos três componentes

**What to build:** um aluno lê no site por que catálogo, pedidos e pagamentos compõem a plataforma. A justificativa vem do produto, não da tecnologia: são capacidades abrangentes e comuns a uma grande quantidade de SaaS, e por isso servem como exemplo tangível para estudar fronteiras, persistência, comunicação e observabilidade. Nenhuma escolha técnica aparece ainda.

**Blocked by:** 01 (Contexto e motivações da plataforma no site)

**Status:** ready-for-agent

- [x] O texto está publicado no site e linkado a partir da página de contexto, com o build verificado
- [x] Cada componente aparece como uma capacidade de produto reconhecível em SaaS, com o que ele permite ao sistema
- [x] A justificativa comum aparece de forma explícita: são componentes abrangentes e presentes em grande quantidade de aplicações comerciais
- [x] O texto explica por que esse conjunto é um exemplo tangível para o aluno, conectando-o ao próprio trabalho
- [x] A variedade de situações — fronteiras entre contextos, persistência diferente, comunicação síncrona e assíncrona e observabilidade — aparece como motivo da escolha do conjunto
- [x] Nenhuma linguagem, banco, framework, contrato ou evento é decidido neste ticket

## Comments

- 2026-11-27: implementado no commit `6232332`. A página `/componentes` foi publicada e linkada a partir do contexto; o verificador do build passou a exigir as três capacidades, a justificativa comum, o exemplo tangível, as quatro situações de estudo e a ausência de decisões técnicas. Revisão nos eixos Standards e Spec aplicada antes do commit. Papel, fronteiras e colaboração dos componentes ficam reservados para o ADR-0001.
