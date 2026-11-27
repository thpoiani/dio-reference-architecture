import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CatalogoRepository, DadosProduto } from '../../domain/catalogo.repository';
import type { EventoProduto, PublicadorEventos } from '../../domain/eventos';
import { CategoriaInput } from '../dtos/inputs/categoria-input';
import { IncluirProdutoInput } from '../dtos/inputs/incluir-produto-input';
import { IncluirProduto } from './incluir-produto';

const comando = () =>
  IncluirProdutoInput.create(
    'prod-04',
    'Caderno didático',
    true,
    CategoriaInput.create('cat-papelaria', 'Papelaria'),
  );

function repositorioCom(resultado: boolean, escritas: DadosProduto[]) {
  return {
    async incluirProduto(dados: DadosProduto): Promise<boolean> {
      escritas.push(dados);
      return resultado;
    },
  } as unknown as CatalogoRepository;
}

function publicadorCom(eventos: EventoProduto[]): PublicadorEventos {
  return {
    async publicar(evento: EventoProduto): Promise<void> {
      eventos.push(evento);
    },
  };
}

test('IncluirProduto publica produto criado com os identificadores envolvidos', async () => {
  const escritas: DadosProduto[] = [];
  const eventos: EventoProduto[] = [];
  const caso = new IncluirProduto(repositorioCom(true, escritas), publicadorCom(eventos));

  const output = await caso.execute(comando());

  assert.ok(output);
  assert.equal(output.fato, 'produto-criado');
  assert.equal(output.produtoId, 'prod-04');
  assert.deepEqual(escritas, [
    {
      id: 'prod-04',
      nome: 'Caderno didático',
      disponivel: true,
      categoria: { id: 'cat-papelaria', nome: 'Papelaria' },
    },
  ]);
  assert.equal(eventos.length, 1);
  assert.equal(eventos[0].fato, 'produto-criado');
  assert.equal(eventos[0].produtoId, 'prod-04');
  assert.equal(eventos[0].categoriaId, 'cat-papelaria');
  assert.equal(eventos[0].nome, 'Caderno didático');
  assert.equal(eventos[0].disponivel, true);
  assert.ok(Number.isFinite(Date.parse(eventos[0].ocorridoEm)));
});

test('IncluirProduto não anuncia criação quando o produto já existe', async () => {
  const eventos: EventoProduto[] = [];
  const caso = new IncluirProduto(repositorioCom(false, []), publicadorCom(eventos));

  const output = await caso.execute(comando());

  assert.equal(output, null);
  assert.equal(eventos.length, 0);
});
