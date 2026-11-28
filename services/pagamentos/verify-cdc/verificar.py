import json
import os

import psycopg
import yaml

DSN = os.environ.get(
    "DATABASE_URL", "postgresql://pagamentos:pagamentos-lab@postgres:5432/pagamentos"
)
TERMOS_PROIBIDOS = (
    "debezium",
    "kafka",
    "connect",
    "cdc",
    "slot",
    "topic",
    "topico",
    "mudanca",
    "change",
    "publication",
)
ISENCOES = (
    "max_replication_slots",
    "max_wal_senders",
    "wal_level=logical",
    "changelog",
)
CHAVES_DE_DEPENDENCIA = (
    "image",
    "build",
    "depends_on",
    "environment",
    "command",
    "entrypoint",
    "volumes",
    "extends",
)
REPLICA_IDENTITY_FULL = "f"

with open("/compose.yaml", encoding="utf-8") as arquivo:
    composicao = yaml.safe_load(arquivo)
with open("/changelog.yaml", encoding="utf-8") as arquivo:
    changelog = arquivo.read()

assert "REPLICA IDENTITY FULL" in changelog, "a identidade de replica deve vir do Liquibase"

basicos = {
    nome: servico
    for nome, servico in composicao["services"].items()
    if not servico.get("profiles")
}
for nome, servico in basicos.items():
    alvo = {"nome": nome}
    alvo.update({chave: servico.get(chave) for chave in CHAVES_DE_DEPENDENCIA})
    for chave, valor in alvo.items():
        texto = json.dumps(valor, ensure_ascii=False).lower()
        for isencao in ISENCOES:
            texto = texto.replace(isencao, "")
        for termo in TERMOS_PROIBIDOS:
            assert termo not in texto, (
                f"o caminho básico não pode depender de {termo}",
                nome,
                chave,
            )

with psycopg.connect(DSN) as conexao:
    parametros = dict(
        conexao.execute(
            """
            SELECT name, setting
            FROM pg_settings
            WHERE name IN ('wal_level', 'max_wal_senders', 'max_replication_slots')
            """,
        ).fetchall()
    )
    identidade = conexao.execute(
        "SELECT relreplident FROM pg_class WHERE oid = 'pagamento'::regclass"
    ).fetchone()[0]
    slots = conexao.execute("SELECT count(*) FROM pg_replication_slots").fetchone()[0]
    publicacoes = conexao.execute("SELECT count(*) FROM pg_publication").fetchone()[0]

assert parametros["wal_level"] == "logical", parametros
assert int(parametros["max_wal_senders"]) > 0, parametros
assert int(parametros["max_replication_slots"]) > 0, parametros
assert identidade == REPLICA_IDENTITY_FULL, identidade
assert slots == 0, slots
assert publicacoes == 0, publicacoes

print(
    "Verificação da preparação para CDC concluída: wal_level logical, parâmetros de replicação ativos e REPLICA IDENTITY FULL aplicada pelo Liquibase em pagamento, sem slot, publicação ou dependência de conector no caminho básico."
)
