import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Kafka } from 'kafkajs';

const baseUrl = 'http://catalogo:3000';
const topico = 'dio.catalogo.produto.v1';
const produtoId = `prod-demo-${randomUUID().slice(0, 8)}`;
const categoriaId = 'cat-papelaria';
const fatos = [
  ['io.dio.catalogo.produto.v1.criado', 'produto-criado'],
  ['io.dio.catalogo.produto.v1.atualizado', 'produto-atualizado'],
  ['io.dio.catalogo.produto.v1.relacionamento-alterado', 'relacionamento-alterado'],
];

async function chamar(method, path, corpo) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const texto = await response.text();
  assert.ok(response.ok, `${method} ${path} falhou: ${response.status} ${texto}`);
}

// A operação didática de escrita provoca os três fatos pela borda REST. O id é
// único por execução para que a verificação seja repetível sem apagar volumes.
await chamar('POST', '/produtos', {
  id: produtoId,
  nome: 'Caderno didático',
  disponivel: true,
  categoria: { id: categoriaId, nome: 'Papelaria' },
});
await chamar('PATCH', `/produtos/${produtoId}`, { disponivel: false });
await chamar('PUT', `/produtos/${produtoId}/relacionados/prod-01`);

const kafka = new Kafka({
  clientId: 'verificacao-eventos',
  brokers: [process.env.KAFKA_BROKER ?? 'kafka:19092'],
});
const consumer = kafka.consumer({ groupId: `verificacao-eventos-${randomUUID()}` });
await consumer.connect();
await consumer.subscribe({ topic: topico, fromBeginning: true });

const recebidos = [];
await consumer.run({
  eachMessage: async ({ message }) => {
    // JSON.parse falha se o payload não for JSON, como aconteceria com Avro.
    recebidos.push(JSON.parse(message.value.toString('utf8')));
  },
});

const limite = Date.now() + 30000;
while (
  recebidos.filter((evento) => evento.data?.produtoId === produtoId).length < fatos.length &&
  Date.now() < limite
) {
  await new Promise((resolve) => setTimeout(resolve, 100));
}

try {
  const doProduto = recebidos.filter((evento) => evento.data?.produtoId === produtoId);
  assert.deepEqual(
    doProduto.slice(0, fatos.length).map((evento) => [evento.type, evento.data.fato]),
    fatos,
  );
  for (const evento of doProduto) {
    assert.equal(evento.specversion, '1.0');
    assert.equal(evento.source, '/catalogo');
    assert.equal(evento.datacontenttype, 'application/json');
    assert.match(evento.id, /^[0-9a-f-]{36}$/);
    assert.ok(Number.isFinite(Date.parse(evento.time)));
  }
  assert.equal(doProduto[0].data.categoriaId, categoriaId);
  assert.equal(doProduto[0].data.nome, 'Caderno didático');
  assert.equal(doProduto[0].data.disponivel, true);
  assert.equal(doProduto[1].data.disponivel, false);
  assert.equal(doProduto[2].data.relacionadoId, 'prod-01');
} finally {
  await consumer.disconnect();
}

console.log(
  'Verificação dos eventos de produto no Kafka concluída: CloudEvents 1.0 structured em JSON no tópico dio.catalogo.produto.v1.',
);
