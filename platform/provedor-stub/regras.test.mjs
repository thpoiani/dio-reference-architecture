import assert from 'node:assert/strict';
import test from 'node:test';
import { corpoInvalido, respostaAutorizacao, resultadoPorToken } from './regras.mjs';

test('token normal produz aprovação com motivo explícito', () => {
  assert.deepEqual(respostaAutorizacao('ped-01', 'tok-abc'), {
    pedidoId: 'ped-01',
    resultado: 'aprovado',
    motivo: 'aprovado-pelo-provedor',
  });
});

test('token com prefixo recusar produz falha sem aleatoriedade', () => {
  assert.equal(resultadoPorToken('recusar-abc'), 'falhado');
  assert.equal(resultadoPorToken('recusar-abc'), resultadoPorToken('recusar-abc'));
  assert.deepEqual(respostaAutorizacao('ped-02', 'recusar-abc'), {
    pedidoId: 'ped-02',
    resultado: 'falhado',
    motivo: 'recusado-pelo-provedor',
  });
});

test('token vazio não é aceito', () => {
  assert.throws(() => resultadoPorToken(''), /token obrigatório/);
  assert.throws(() => resultadoPorToken(undefined), /token obrigatório/);
});

test('pedido vazio não é aceito', () => {
  assert.throws(() => respostaAutorizacao('', 'tok-abc'), /pedidoId obrigatório/);
});

test('o provedor não devolve dado de cartão na resposta', () => {
  const resposta = respostaAutorizacao('ped-03', 'tok-abc');
  assert.deepEqual(Object.keys(resposta).sort(), ['motivo', 'pedidoId', 'resultado']);
  assert.equal(corpoInvalido().erro, 'payload-invalido');
});
