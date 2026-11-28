export function resultadoPorToken(token) {
  if (typeof token !== 'string' || token.length === 0) {
    throw new Error('token obrigatório');
  }
  return token.startsWith('recusar-') ? 'falhado' : 'aprovado';
}

export function respostaAutorizacao(pedidoId, token) {
  if (typeof pedidoId !== 'string' || pedidoId.length === 0) {
    throw new Error('pedidoId obrigatório');
  }
  const resultado = resultadoPorToken(token);
  return {
    pedidoId,
    resultado,
    motivo: resultado === 'aprovado' ? 'aprovado-pelo-provedor' : 'recusado-pelo-provedor',
  };
}

export function corpoInvalido() {
  return { erro: 'payload-invalido' };
}
