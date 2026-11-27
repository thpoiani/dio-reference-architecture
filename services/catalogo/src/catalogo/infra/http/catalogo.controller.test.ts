import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BadRequestException, ConflictException, NotFoundException, ValidationPipe } from '@nestjs/common';
import { AlterarRelacionamentoInput } from '../../api/dtos/inputs/alterar-relacionamento-input';
import { AtualizarProdutoInput } from '../../api/dtos/inputs/atualizar-produto-input';
import { IncluirProdutoInput } from '../../api/dtos/inputs/incluir-produto-input';
import { FatoProdutoOutput } from '../../api/dtos/outputs/fato-produto-output';
import { AlterarRelacionamento } from '../../api/use-cases/alterar-relacionamento';
import { AtualizarProduto } from '../../api/use-cases/atualizar-produto';
import { ConsultarProduto } from '../../api/use-cases/consultar-produto';
import { ConsultarProdutos } from '../../api/use-cases/consultar-produtos';
import { IncluirProduto } from '../../api/use-cases/incluir-produto';
import { CatalogoController } from './catalogo.controller';
import { AtualizarProdutoRequest } from './dto/requests/atualizar-produto-request';
import { CategoriaRequest } from './dto/requests/categoria-request';
import { IncluirProdutoRequest } from './dto/requests/incluir-produto-request';

function controllerCom(
  incluir: Partial<IncluirProduto> = {},
  atualizar: Partial<AtualizarProduto> = {},
  alterar: Partial<AlterarRelacionamento> = {},
): CatalogoController {
  return new CatalogoController(
    {} as ConsultarProdutos,
    {} as ConsultarProduto,
    incluir as unknown as IncluirProduto,
    atualizar as unknown as AtualizarProduto,
    alterar as unknown as AlterarRelacionamento,
  );
}

function requestIncluir(): IncluirProdutoRequest {
  const request = new IncluirProdutoRequest();
  request.id = 'prod-04';
  request.nome = 'Caderno didático';
  request.disponivel = true;
  request.categoria = new CategoriaRequest();
  request.categoria.id = 'cat-papelaria';
  request.categoria.nome = 'Papelaria';
  return request;
}

test('CatalogoController converte request em input imutável e output em response', async () => {
  let recebido: IncluirProdutoInput | undefined;
  const controller = controllerCom({
    async execute(input: IncluirProdutoInput) {
      recebido = input;
      return FatoProdutoOutput.create('produto-criado', input.id);
    },
  } as unknown as IncluirProduto);

  const response = await controller.incluir(requestIncluir());

  assert.ok(recebido instanceof IncluirProdutoInput);
  assert.equal(recebido?.id, 'prod-04');
  assert.equal(recebido?.categoria.nome, 'Papelaria');
  assert.equal(response.fato, 'produto-criado');
  assert.equal(response.produtoId, 'prod-04');
  assert.equal(response.relacionadoId, undefined);
});

test('CatalogoController recusa produto já incluído em vez de anunciar outra criação', async () => {
  const controller = controllerCom({
    async execute() {
      return null;
    },
  } as unknown as IncluirProduto);

  await assert.rejects(() => controller.incluir(requestIncluir()), ConflictException);
});

test('CatalogoController converte atualização e devolve o fato', async () => {
  let recebidoId: string | undefined;
  const controller = controllerCom(
    {},
    {
      async execute(input: AtualizarProdutoInput) {
        recebidoId = input.id;
        return FatoProdutoOutput.create('produto-atualizado', input.id);
      },
    } as unknown as AtualizarProduto,
  );
  const request = new AtualizarProdutoRequest();
  request.disponivel = false;

  const response = await controller.atualizar('prod-04', request);

  assert.equal(recebidoId, 'prod-04');
  assert.equal(response.fato, 'produto-atualizado');
});

test('CatalogoController recusa atualização vazia antes de construir o input', async () => {
  const controller = controllerCom();

  await assert.rejects(
    () => controller.atualizar('prod-04', new AtualizarProdutoRequest()),
    BadRequestException,
  );
});

test('CatalogoController responde 404 quando a atualização não encontra o produto', async () => {
  const controller = controllerCom(
    {},
    {
      async execute() {
        return null;
      },
    } as unknown as AtualizarProduto,
  );
  const request = new AtualizarProdutoRequest();
  request.disponivel = false;

  await assert.rejects(() => controller.atualizar('prod-inexistente', request), NotFoundException);
});

test('CatalogoController converte alteração de relacionamento e devolve ambos os ids', async () => {
  const controller = controllerCom(
    {},
    {},
    {
      async execute(input: AlterarRelacionamentoInput) {
        return FatoProdutoOutput.create(
          'relacionamento-alterado',
          input.produtoId,
          input.relacionadoId,
        );
      },
    } as unknown as AlterarRelacionamento,
  );

  const response = await controller.alterarRelacionamento('prod-04', 'prod-01');

  assert.equal(response.fato, 'relacionamento-alterado');
  assert.equal(response.produtoId, 'prod-04');
  assert.equal(response.relacionadoId, 'prod-01');
});

test('ValidationPipe recusa request de inclusão sem categoria', async () => {
  const invalido = new IncluirProdutoRequest();
  invalido.id = 'prod-04';
  invalido.nome = 'Caderno didático';
  invalido.disponivel = true;
  const pipe = new ValidationPipe({ whitelist: true, transform: true });

  await assert.rejects(
    () => pipe.transform(invalido, { type: 'body', metatype: IncluirProdutoRequest }),
    BadRequestException,
  );
});
