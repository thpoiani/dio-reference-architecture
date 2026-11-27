import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConsultarProdutoInput } from '../../api/dtos/inputs/consultar-produto-input';
import { consultarProdutoInputFrom } from './mappers';

test('consultarProdutoInputFrom converte o id da rota em input imutável', () => {
  const input = consultarProdutoInputFrom('prod-04');

  assert.ok(input instanceof ConsultarProdutoInput);
  assert.equal(input.id, 'prod-04');
});
