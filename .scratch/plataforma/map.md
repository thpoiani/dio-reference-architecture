# Mapa da plataforma

Ordem dos esforços registrados até agora. O prefixo numérico é a ordem, não o nome do estágio.

1. [01-fundacao](./01-fundacao/spec.md) — estrutura do repositório e site Docusaurus. Fronteira: ticket 01.
2. [02-curso](./02-curso/spec.md) — produto da plataforma: contexto, motivações, necessidade dos componentes e ADR-0001. Bloqueado pela fundação.
3. [03-dominios](./03-dominios/spec.md) — especificações de produto de catálogo, pedidos e pagamentos, ADRs 0002 a 0004 e linguagem ubíqua. Bloqueado pelo ADR-0001.
4. [04-implementacao-catalogo](./04-implementacao-catalogo/spec.md) — primeiro serviço executável: consulta REST, validação gRPC unária e eventos de produto no Kafka. Bloqueado pelo ADR-0002 e pelo glossário. Fronteira: ticket 01.
5. [05-implementacao-pedidos](./05-implementacao-pedidos/spec.md) — segundo serviço executável: ciclo de vida REST, validação gRPC no catálogo, evento pedido criado no Kafka e narrativa no site. Bloqueado pelo ADR-0003, pelo glossário e pelo contrato gRPC do catálogo. Fechado: quatro tickets, implementados e documentados até `806057c`.

6. [06-implementacao-pagamentos](./06-implementacao-pagamentos/spec.md) — terceiro serviço executável: webhook simulado, eventos de pagamento no Kafka e Postgres preparado para CDC, sem conector e sem consumo de `pedido-criado`. Bloqueado pelo ADR-0004 e pelo glossário; executado depois de pedidos para a narrativa evolutiva. Fechado: quatro tickets, implementados e documentados até `b79404f`.

7. [07-simulador](./07-simulador/spec.md) — simulador one-shot da jornada ponta a ponta: Produto no catálogo, Pedido validado em pedidos, Resultado do provedor em pagamentos e os três fatos correlacionados no Kafka, sem mudar fronteiras. Bloqueado pelos três esforços de implementação. Fechado: quatro tickets, implementados e documentados até `ce30d05`, com a jornada executada repetidamente sem limpar volumes.

8. [08-autorizacao-de-pagamento](./08-autorizacao-de-pagamento/spec.md) — evolução da jornada com fronteira PCI: pedidos autoriza o pagamento por gRPC, pagamentos chama provedor simulado e publica o fato, o Pedido termina por SSE e o simulador acompanha o desfecho. Bloqueado pelo ADR-0019 e pelos esforços 04 a 07. Fechado: quatro tickets, implementados e documentados até `0e63540`, com a jornada executada duas vezes seguidas sem limpar volumes.

9. [09-projecao-de-produtos](./09-projecao-de-produtos/spec.md) — projeção local de Produto em pedidos, alimentada por `dio.catalogo.produto.v1`, substitui a validação gRPC; backfill one-shot cobre os produtos do seed e a narrativa inverte a decisão anterior. Bloqueado pelo ADR-0020 e pelos esforços 04 a 08. Fechado: quatro tickets, implementados e documentados neste degrau, com a jornada executada duas vezes seguidas sem limpar volumes.

Cada diretório contém seu `spec.md` e seus tickets em `issues/`, numerados a partir de 01. A retro final de pedidos está no final da spec do esforço 05, a de pagamentos no final da spec do esforço 06, a da autorização no final da spec do esforço 08 e a da projeção no final da spec do esforço 09.
