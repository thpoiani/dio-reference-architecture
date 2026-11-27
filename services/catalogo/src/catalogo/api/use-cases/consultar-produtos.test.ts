import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CatalogoRepository } from '../../domain/catalogo.repository';
import { Categoria, Produto } from '../../domain/produto';
import { ConsultarProdutos } from './consultar-produtos';

test('ConsultarProdutos devolve CategoriaDTO para Produto com categoria', async () => {
  const repository = {
    async findProdutos(): Promise<Produto[]> {
      return [new Produto('prod-01', 'Caderno A5', true, new Categoria('cat-1', 'Papelaria'))];
    },
  } as unknown as CatalogoRepository;

  const output = await new ConsultarProdutos(repository).execute();

  assert.equal(output.produtos.length, 1);
  assert.equal(output.produtos[0].id, 'prod-01');
  assert.equal(output.produtos[0].categoria?.nome, 'Papelaria');
});

test('ConsultarProdutos devolve categoria nula quando o Produto não tem categoria', async () => {
  const repository = {
    async findProdutos(): Promise<Produto[]> {
      return [new Produto('prod-02', 'Caneta azul', true, null)];
    },
  } as unknown as CatalogoRepository;

  const output = await new ConsultarProdutos(repository).execute();

  assert.equal(output.produtos[0].categoria, null);
});
