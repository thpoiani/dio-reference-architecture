import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Categoria, Produto } from './produto';
import { situacaoProduto } from './situacao-produto';

const produto = (disponivel: boolean) =>
  new Produto('prod-01', 'Caderno A5', disponivel, new Categoria('cat-1', 'Papelaria'));

test('situacaoProduto reporta AUSENTE quando não há Produto', () => {
  assert.equal(situacaoProduto(null), 'AUSENTE');
});

test('situacaoProduto reporta DISPONIVEL para Produto disponível', () => {
  assert.equal(situacaoProduto(produto(true)), 'DISPONIVEL');
});

test('situacaoProduto reporta INDISPONIVEL para Produto indisponível', () => {
  assert.equal(situacaoProduto(produto(false)), 'INDISPONIVEL');
});
