import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CatalogoRepository } from '../../domain/catalogo.repository';
import { Categoria, Produto } from '../../domain/produto';
import { ValidarProdutoInput } from '../dtos/inputs/validar-produto-input';
import { ValidarProduto } from './validar-produto';

function repositorioCom(produto: Produto | null): CatalogoRepository {
  return {
    async findProduto(): Promise<Produto | null> {
      return produto;
    },
  } as unknown as CatalogoRepository;
}

test('ValidarProduto reporta AUSENTE para produto que não existe', async () => {
  const output = await new ValidarProduto(repositorioCom(null)).execute(
    ValidarProdutoInput.create('prod-inexistente'),
  );
  assert.equal(output.situacao, 'AUSENTE');
});

test('ValidarProduto reporta INDISPONIVEL para produto existente sem disponibilidade', async () => {
  const produto = new Produto('prod-03', 'Lápis', false, new Categoria('cat-1', 'Papelaria'));
  const output = await new ValidarProduto(repositorioCom(produto)).execute(
    ValidarProdutoInput.create('prod-03'),
  );
  assert.equal(output.situacao, 'INDISPONIVEL');
});

test('ValidarProduto reporta DISPONIVEL para produto existente e disponível', async () => {
  const produto = new Produto('prod-01', 'Caderno A5', true, new Categoria('cat-1', 'Papelaria'));
  const output = await new ValidarProduto(repositorioCom(produto)).execute(
    ValidarProdutoInput.create('prod-01'),
  );
  assert.equal(output.situacao, 'DISPONIVEL');
});
