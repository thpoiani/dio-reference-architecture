import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CatalogoRepository } from '../../domain/catalogo.repository';
import { Categoria, Produto } from '../../domain/produto';
import { ConsultarProdutoInput } from '../dtos/inputs/consultar-produto-input';
import { ConsultarProduto } from './consultar-produto';

function repositorioCom(produto: Produto | null) {
  return {
    async findProduto(): Promise<Produto | null> {
      return produto;
    },
    async findRelacionados() {
      return [{ id: 'prod-02', nome: 'Caneta azul' }];
    },
  } as unknown as CatalogoRepository;
}

test('ConsultarProduto devolve o Produto e seus Produtos relacionados', async () => {
  const produto = new Produto('prod-01', 'Caderno A5', true, new Categoria('cat-1', 'Papelaria'));

  const output = await new ConsultarProduto(repositorioCom(produto)).execute(
    ConsultarProdutoInput.create('prod-01'),
  );

  assert.ok(output);
  assert.equal(output.produto.nome, 'Caderno A5');
  assert.equal(output.produtosRelacionados.length, 1);
  assert.equal(output.produtosRelacionados[0].nome, 'Caneta azul');
});

test('ConsultarProduto devolve nulo quando o Produto não existe', async () => {
  const output = await new ConsultarProduto(repositorioCom(null)).execute(
    ConsultarProdutoInput.create('prod-inexistente'),
  );

  assert.equal(output, null);
});
