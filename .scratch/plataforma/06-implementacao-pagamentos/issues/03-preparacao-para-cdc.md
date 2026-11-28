# 03: Preparação do Postgres para CDC

**What to build:** um aluno verifica que o Postgres de pagamentos está pronto para um futuro cenário de CDC sem que o CDC tenha sido executado. A preparação aparece como configuração observável do banco, não como conector, slot ou evento de mudança.

**Blocked by:** 01 (Webhook simulado e persistência em Postgres)

**Status:** ready-for-agent

- [x] A instância Postgres usa `wal_level=logical`, com `max_wal_senders` e `max_replication_slots` positivos.
- [x] A tabela `pagamento` usa `REPLICA IDENTITY FULL`, aplicada pelo mesmo changelog Liquibase.
- [x] Um serviço one-shot lê `pg_settings` e `pg_class` e confirma a preparação sem iniciar replicação.
- [x] O verificador também falha se um conector Debezium, slot de replicação ou tópico de mudanças aparecer como dependência do caminho básico.
- [x] Nenhum consumidor de mudanças, transformação de linha ou publicação de mudanças é implementado nesta fatia.
- [x] A verificação roda como serviço one-shot no Compose; nenhum diretório de scripts é criado.
- [x] Nenhum ADR novo além dos autorizados é escrito.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `8cb24cc`. O verificador one-shot lê `pg_settings`, `pg_class`, `pg_replication_slots` e `pg_publication`, e confirma `wal_level=logical`, parâmetros de replicação positivos e `REPLICA IDENTITY FULL` na tabela `pagamento`. Também lê o changelog montado somente para leitura para provar que a identidade de replica vem do Liquibase, e varre imagem, build, dependências, ambiente, comando, entrypoint, volumes e extensão dos serviços sem profile para falhar se Debezium, Kafka, conector, tópico de mudança, slot ou publicação aparecer no caminho básico; os parâmetros legítimos de replicação e o nome `changelog` são isentados do scan. Nenhum slot, publicação, conector, consumidor de mudanças ou transformação de linha foi criado. Revisões Standards e Spec aplicadas antes do commit: ampliação do scan de dependências, verificação da procedência da identidade de replica e nomeação explícita do valor `REPLICA IDENTITY FULL`. Nenhum remote, tag, mudança de visibilidade, Pages, publicação, consumidor de `pedido-criado` ou integração com pedidos foi criado. `npm test` na raiz e o verificador one-shot do Compose passaram.
