# 03: Preparação do Postgres para CDC

**What to build:** um aluno verifica que o Postgres de pagamentos está pronto para um futuro cenário de CDC sem que o CDC tenha sido executado. A preparação aparece como configuração observável do banco, não como conector, slot ou evento de mudança.

**Blocked by:** 01 (Webhook simulado e persistência em Postgres)

**Status:** ready-for-agent

- [ ] A instância Postgres usa `wal_level=logical`, com `max_wal_senders` e `max_replication_slots` positivos.
- [ ] A tabela `pagamento` usa `REPLICA IDENTITY FULL`, aplicada pelo mesmo changelog Liquibase.
- [ ] Um serviço one-shot lê `pg_settings` e `pg_class` e confirma a preparação sem iniciar replicação.
- [ ] O verificador também falha se um conector Debezium, slot de replicação ou tópico de mudanças aparecer como dependência do caminho básico.
- [ ] Nenhum consumidor de mudanças, transformação de linha ou publicação de mudanças é implementado nesta fatia.
- [ ] A verificação roda como serviço one-shot no Compose; nenhum diretório de scripts é criado.
- [ ] Nenhum ADR novo além dos autorizados é escrito.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments
