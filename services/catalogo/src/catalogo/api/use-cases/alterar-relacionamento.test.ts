import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CatalogoRepository } from '../../domain/catalogo.repository';
import type { EventoProduto, PublicadorEventos } from '../../domain/eventos';
import { AlterarRelacionamentoInput } from '../dtos/inputs/alterar-relacionamento-input';
import { AlterarRelacionamento } from './alterar-relacionamento';

function casoCom(repositorio: CatalogoRepository, publicador: PublicadorEventos) {
  return new AlterarRelacionamento(repositorio, publicador);
}

test('AlterarRelacionamento publica relacionamento alterado quando ambos os produtos existem', async () => {
  const eventos: EventoProduto[] = [];
  const repository = {
    async alterarRelacionamento(): Promise<boolean> {
      return true;
    },
  } as unknown as CatalogoRepository;
  const publicador: PublicadorEventos = {
    async publicar(evento: EventoProduto): Promise<void> {
      eventos.push(evento);
    },
  };

  const output = await casoCom(repository, publicador).execute(
    AlterarRelacionamentoInput.create('prod-04', 'prod-01'),
  );

  assert.ok(output);
  assert.equal(output.fato, 'relacionamento-alterado');
  assert.equal(output.produtoId, 'prod-04');
  assert.equal(output.relacionadoId, 'prod-01');
  assert.equal(eventos.length, 1);
  assert.equal(eventos[0].fato, 'relacionamento-alterado');
  assert.equal(eventos[0].relacionadoId, 'prod-01');
});

test('AlterarRelacionamento não publica fato quando um dos produtos não existe', async () => {
  let publicou = false;
  const repository = {
    async alterarRelacionamento(): Promise<boolean> {
      return false;
    },
  } as unknown as CatalogoRepository;
  const publicador: PublicadorEventos = {
    async publicar(): Promise<void> {
      publicou = true;
    },
  };

  const output = await casoCom(repository, publicador).execute(
    AlterarRelacionamentoInput.create('prod-04', 'prod-inexistente'),
  );

  assert.equal(output, null);
  assert.equal(publicou, false);
});
