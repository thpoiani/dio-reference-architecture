import { createServer } from 'node:http';
import { corpoInvalido, respostaAutorizacao } from './regras.mjs';

const porta = Number(process.env.PORT ?? '8080');

function lerCorpo(requisicao) {
  return new Promise((resolve, reject) => {
    let texto = '';
    requisicao.setEncoding('utf8');
    requisicao.on('data', (parte) => {
      texto += parte;
    });
    requisicao.on('end', () => resolve(texto));
    requisicao.on('error', reject);
  });
}

export const servidor = createServer(async (requisicao, resposta) => {
  if (requisicao.method === 'GET' && requisicao.url === '/health') {
    resposta.writeHead(200, { 'content-type': 'application/json' });
    resposta.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (requisicao.method !== 'POST' || requisicao.url !== '/autorizar') {
    resposta.writeHead(404, { 'content-type': 'application/json' });
    resposta.end(JSON.stringify({ erro: 'nao-encontrado' }));
    return;
  }

  try {
    const dados = JSON.parse(await lerCorpo(requisicao));
    const corpo = respostaAutorizacao(dados?.pedidoId, dados?.token);
    resposta.writeHead(200, { 'content-type': 'application/json' });
    resposta.end(JSON.stringify(corpo));
  } catch {
    resposta.writeHead(400, { 'content-type': 'application/json' });
    resposta.end(JSON.stringify(corpoInvalido()));
  }
});

if (process.argv[1]?.endsWith('servidor.mjs')) {
  servidor.listen(porta, '0.0.0.0');
}
