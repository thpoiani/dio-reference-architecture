# Mapa da plataforma

Ordem dos esforços registrados até agora. O prefixo numérico é a ordem, não o nome do estágio.

1. [01-fundacao](./01-fundacao/spec.md) — estrutura do repositório e site Docusaurus. Fronteira: ticket 01.
2. [02-curso](./02-curso/spec.md) — produto da plataforma: contexto, motivações, necessidade dos componentes e ADR-0001. Bloqueado pela fundação.
3. [03-dominios](./03-dominios/spec.md) — especificações de produto de catálogo, pedidos e pagamentos, ADRs 0002 a 0004 e linguagem ubíqua. Bloqueado pelo ADR-0001.
4. [04-implementacao-catalogo](./04-implementacao-catalogo/spec.md) — primeiro serviço executável: consulta REST, validação gRPC unária e eventos de produto no Kafka. Bloqueado pelo ADR-0002 e pelo glossário. Fronteira: ticket 01.

Cada diretório contém seu `spec.md` e seus tickets em `issues/`, numerados a partir de 01.
