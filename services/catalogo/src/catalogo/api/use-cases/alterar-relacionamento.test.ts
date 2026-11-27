import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RelacionamentoIds } from '../../domain/catalogo.repository';
import type { EventoProduto } from '../../domain/eventos';
import { AlterarRelacionamentoInput } from '../dtos/inputs/alterar-relacionamento-input';
import { AlterarRelacionamento } from './alterar-relacionamento';
import { publicadorCom, repositorioComRelacionamento } from './fakes';

test('AlterarRelacionamento publica relacionamento alterado quando ambos os produtos existem', async () => {
  const eventos: EventoProduto[] = [];
  const chamadas: RelacionamentoIds[] = [];
  const caso = new AlterarRelacionamento(
    repositorioComRelacionamento(true, chamadas),
    publicadorCom(eventos),
  );

  const output = await caso.execute(
    AlterarRelacionamentoInput.create('prod-04', 'prod-01'),
  );

  assert.ok(output);
  assert.equal(output.fato, 'relacionamento-alterado');
  assert.equal(output.produtoId, 'prod-04');
  assert.equal(output.relacionadoId, 'prod-01');
  assert.deepEqual(chamadas, [{ produtoId: 'prod-04', relacionadoId: 'prod-01' }]);
  assert.equal(eventos.length, 1);
  assert.equal(eventos[0].fato, 'relacionamento-alterado');
  assert.equal(eventos[0].relacionadoId, 'prod-01');
});

test('AlterarRelacionamento não publica fato quando um dos produtos não existe', async () => {
  const eventos: EventoProduto[] = [];
  const caso = new AlterarRelacionamento(
    repositorioComRelacionamento(false, []),
    publicadorCom(eventos),
  );

  const output = await caso.execute(
    AlterarRelacionamentoInput.create('prod-04', 'prod-inexistente'),
  );

  assert.equal(output, null);
  assert.equal(eventos.length, 0);
});
