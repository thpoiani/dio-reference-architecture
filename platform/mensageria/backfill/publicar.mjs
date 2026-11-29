import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Kafka } from 'kafkajs';

const catalogoUrl = process.env.CATALOGO_URL ?? 'http://catalogo:3000';
const broker = process.env.KAFKA_BROKER ?? 'kafka:19092';
const topico = process.env.KAFKA_TOPICO_PRODUTOS ?? 'dio.catalogo.produto.v1';

// One-shot de laboratório, fora dos três contextos: os produtos do seed em
// Cypher nunca passaram por uma escrita REST e, por isso, não têm evento.
// Ele lê o próprio tópico para não republicar Produto que já anunciou criação.
const resposta = await fetch(`${catalogoUrl}/produtos`);
assert.equal(resposta.status, 200, `GET /produtos falhou: ${resposta.status}`);
const corpo = await resposta.json();
const produtos = Array.isArray(corpo) ? corpo : corpo?.produtos;
assert.ok(Array.isArray(produtos), 'GET /produtos não devolveu uma lista');

const kafka = new Kafka({ clientId: 'backfill-produtos', brokers: [broker] });
const comEvento = new Set();
const consumidor = kafka.consumer({ groupId: novoGrupo() });

function novoGrupo() {
  return `backfill-produtos-${randomUUID()}`;
}

await consumidor.connect();
await consumidor.subscribe({ topic: topico, fromBeginning: true });
await consumidor.run({
  eachMessage: async ({ message }) => {
    const envelope = JSON.parse(message.value.toString('utf8'));
    if (envelope?.data?.fato === 'produto-criado' && envelope.data.produtoId) {
      comEvento.add(envelope.data.produtoId);
    }
  },
});
// Janela curta e determinística para drenar o histórico existente. O tópico é
// pequeno no laboratório; não há promessa de consumo exatamente uma vez.
await new Promise((resolve) => setTimeout(resolve, 3000));
await consumidor.disconnect();

const pendentes = produtos.filter((produto) => !comEvento.has(produto.id));
const producer = kafka.producer();
await producer.connect();
try {
  for (const produto of pendentes) {
    const envelope = {
      specversion: '1.0',
      type: 'io.dio.catalogo.produto.v1.criado',
      source: '/catalogo',
      id: randomUUID(),
      time: new Date().toISOString(),
      datacontenttype: 'application/json',
      data: {
        fato: 'produto-criado',
        produtoId: produto.id,
        ...(produto.categoria?.id ? { categoriaId: produto.categoria.id } : {}),
        ...(produto.nome !== undefined ? { nome: produto.nome } : {}),
        ...(produto.disponivel !== undefined ? { disponivel: produto.disponivel } : {}),
      },
    };
    await producer.send({ topic: topico, messages: [{ value: JSON.stringify(envelope) }] });
  }
} finally {
  await producer.disconnect();
}

console.log(
  `Backfill concluído: ${pendentes.length} produto(s) sem evento anunciado(s) em ${topico}; ${comEvento.size} já tinham fato.`,
);
