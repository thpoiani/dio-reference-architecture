import assert from 'node:assert/strict';
import { test } from 'node:test';
import { eventoProduto, tipoEventoProduto } from './eventos';

test('eventoProduto preenche ocorridoEm sem alterar os dados da operação', () => {
  const evento = eventoProduto({
    fato: 'produto-criado',
    produtoId: 'prod-04',
    categoriaId: 'cat-papelaria',
    nome: 'Caderno didático',
    disponivel: true,
  });

  assert.equal(evento.fato, 'produto-criado');
  assert.equal(evento.produtoId, 'prod-04');
  assert.equal(evento.categoriaId, 'cat-papelaria');
  assert.ok(Number.isFinite(Date.parse(evento.ocorridoEm)));
});

test('tipoEventoProduto deriva o sufixo do fato de domínio', () => {
  assert.equal(tipoEventoProduto('produto-criado'), 'io.dio.catalogo.produto.v1.criado');
  assert.equal(tipoEventoProduto('produto-atualizado'), 'io.dio.catalogo.produto.v1.atualizado');
  assert.equal(
    tipoEventoProduto('relacionamento-alterado'),
    'io.dio.catalogo.produto.v1.relacionamento-alterado',
  );
});
