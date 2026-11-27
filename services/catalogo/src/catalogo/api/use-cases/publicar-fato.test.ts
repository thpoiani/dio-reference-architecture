import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { EventoProduto } from '../../domain/eventos';
import { publicadorCom } from './fakes';
import { publicarFato } from './publicar-fato';

test('publicarFato data o evento, publica uma vez e devolve o output', async () => {
  const eventos: EventoProduto[] = [];

  const output = await publicarFato(publicadorCom(eventos), {
    fato: 'relacionamento-alterado',
    produtoId: 'prod-04',
    relacionadoId: 'prod-01',
  });

  assert.ok(output);
  assert.equal(output.fato, 'relacionamento-alterado');
  assert.equal(output.produtoId, 'prod-04');
  assert.equal(output.relacionadoId, 'prod-01');
  assert.equal(eventos.length, 1);
  assert.ok(Number.isFinite(Date.parse(eventos[0].ocorridoEm)));
});
