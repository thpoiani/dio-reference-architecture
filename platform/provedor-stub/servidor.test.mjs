import assert from 'node:assert/strict';
import test from 'node:test';
import { servidor } from './servidor.mjs';

test('o provedor responde autorização pelo HTTP e expõe health sem dado sensível', async (t) => {
  await new Promise((resolve) => servidor.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => servidor.close(resolve)));
  const base = `http://127.0.0.1:${servidor.address().port}`;

  const saude = await fetch(`${base}/health`);
  assert.equal(saude.status, 200);
  assert.deepEqual(await saude.json(), { status: 'ok' });

  const aprovado = await fetch(`${base}/autorizar`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pedidoId: 'ped-01', valor: '10.00', moeda: 'BRL', token: 'tok-abc' }),
  });
  assert.equal(aprovado.status, 200);
  assert.deepEqual(await aprovado.json(), {
    pedidoId: 'ped-01',
    resultado: 'aprovado',
    motivo: 'aprovado-pelo-provedor',
  });

  const recusado = await fetch(`${base}/autorizar`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pedidoId: 'ped-02', valor: '10.00', moeda: 'BRL', token: 'recusar-abc' }),
  });
  assert.equal((await recusado.json()).resultado, 'falhado');

  const invalido = await fetch(`${base}/autorizar`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pedidoId: 'ped-03' }),
  });
  assert.equal(invalido.status, 400);
  assert.deepEqual(await invalido.json(), { erro: 'payload-invalido' });
});
