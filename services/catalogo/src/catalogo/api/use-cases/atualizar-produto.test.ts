import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AtualizacaoProduto } from '../../domain/catalogo.repository';
import type { EventoProduto } from '../../domain/eventos';
import { AtualizarProdutoInput } from '../dtos/inputs/atualizar-produto-input';
import { AtualizarProduto } from './atualizar-produto';
import { publicadorCom, repositorioComAtualizacao } from './fakes';

test('AtualizarProduto publica produto atualizado sem consultar o catálogo', async () => {
  const escritas: AtualizacaoProduto[] = [];
  const eventos: EventoProduto[] = [];
  const caso = new AtualizarProduto(
    repositorioComAtualizacao(true, escritas),
    publicadorCom(eventos),
  );

  const output = await caso.execute(AtualizarProdutoInput.create('prod-04', undefined, false));

  assert.ok(output);
  assert.equal(output.fato, 'produto-atualizado');
  assert.deepEqual(escritas, [{ id: 'prod-04', nome: undefined, disponivel: false }]);
  assert.equal(eventos.length, 1);
  assert.equal(eventos[0].fato, 'produto-atualizado');
  assert.equal(eventos[0].produtoId, 'prod-04');
  assert.equal(eventos[0].disponivel, false);
  assert.equal('nome' in eventos[0], false);
});

test('AtualizarProduto não publica fato quando o produto não existe', async () => {
  const eventos: EventoProduto[] = [];
  const caso = new AtualizarProduto(repositorioComAtualizacao(false, []), publicadorCom(eventos));

  const output = await caso.execute(AtualizarProdutoInput.create('prod-inexistente', 'Novo nome'));

  assert.equal(output, null);
  assert.equal(eventos.length, 0);
});
