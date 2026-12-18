#!/usr/bin/env node
// Simulador contínuo da Live 03: gera tráfego real pela borda para que logs,
// métricas e traces apareçam no OpenObserve durante a apresentação.
//
// Cada volta mistura fluxo feliz, erro de negócio/validação e pagamento
// recusado. O intervalo e os tokens são configuráveis por variáveis de ambiente.

const CADDY_URL = (process.env.CADDY_URL ?? 'http://caddy:8080').replace(/\/$/, '');
const INTERVALO_MS = Math.max(
  1000,
  Number(process.env.SIMULADOR_INTERVALO_MS ?? '3000'),
);
const PRODUTO_ID = process.env.SIMULADOR_PRODUTO_ID ?? 'prod-01';
const TOKEN_APROVADO = process.env.SIMULADOR_TOKEN_APROVADO ?? 'tok-jornada';
const TOKEN_RECUSADO = process.env.SIMULADOR_TOKEN_RECUSADO ?? 'recusar-simulador';

const dormir = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function registrar(level, event, campos = {}) {
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      service_name: 'simulador-observabilidade',
      event,
      message: event,
      ...campos,
    }),
  );
}

async function requisitar(metodo, caminho, corpo) {
  try {
    const resposta = await fetch(`${CADDY_URL}${caminho}`, {
      method: metodo,
      headers:
        corpo === undefined ? {} : { 'content-type': 'application/json' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: AbortSignal.timeout(8000),
    });
    const texto = await resposta.text();
    let body;
    try {
      body = texto ? JSON.parse(texto) : null;
    } catch {
      body = texto;
    }
    return { status: resposta.status, body };
  } catch (erro) {
    return { status: 0, error: erro.message };
  }
}

async function criarPedido(produtoId = PRODUTO_ID) {
  const resposta = await requisitar('POST', '/pedidos', { produtoId });
  if (resposta.status !== 202 || !resposta.body?.id) {
    registrar('WARN', 'simulador.pedido_nao_criado', {
      status: resposta.status,
      erro: resposta.error,
      produto_id: produtoId,
    });
    return null;
  }
  return resposta.body;
}

async function validarPedido(pedidoId, token) {
  return requisitar('POST', `/pedidos/${pedidoId}/validacao`, { token });
}

async function checkout(token, evento) {
  const pedido = await criarPedido();
  if (!pedido) return;
  const validacao = await validarPedido(pedido.id, token);
  const estado = validacao.body?.estado ?? 'desconhecido';
  const campos = {
    pedido_id: pedido.id,
    produto_id: PRODUTO_ID,
    status: validacao.status,
    estado,
  };
  if (validacao.status >= 500 || validacao.status === 0) {
    registrar('ERROR', 'simulador.checkout_falhou', {
      ...campos,
      erro: validacao.error,
    });
  } else if (evento === 'recusado') {
    registrar('WARN', 'simulador.pagamento_recusado', campos);
  } else if (estado === 'Concluído') {
    registrar('INFO', 'simulador.checkout_concluido', campos);
  } else {
    registrar('WARN', 'simulador.checkout_nao_concluido', campos);
  }
}

const cenarios = {
  async catalogo_lista() {
    const resposta = await requisitar('GET', '/produtos');
    const produtos = Array.isArray(resposta.body)
      ? resposta.body
      : (resposta.body?.produtos ?? []);
    registrar(resposta.status === 200 ? 'INFO' : 'WARN', 'simulador.catalogo_lista', {
      status: resposta.status,
      produtos: produtos.length,
    });
  },

  async catalogo_produto() {
    const resposta = await requisitar('GET', `/produtos/${PRODUTO_ID}`);
    registrar(resposta.status === 200 ? 'INFO' : 'WARN', 'simulador.catalogo_produto', {
      produto_id: PRODUTO_ID,
      status: resposta.status,
    });
  },

  async checkout_aprovado() {
    await checkout(TOKEN_APROVADO, 'aprovado');
  },

  async checkout_recusado() {
    await checkout(TOKEN_RECUSADO, 'recusado');
  },

  async erro_produto_404() {
    const produto = `produto-inexistente-${Date.now()}`;
    const resposta = await requisitar('GET', `/produtos/${produto}`);
    registrar('WARN', 'simulador.produto_inexistente', {
      produto_id: produto,
      status: resposta.status,
    });
  },

  async erro_conflito_409() {
    const resposta = await requisitar('POST', '/produtos', {
      id: PRODUTO_ID,
      nome: 'Produto duplicado do simulador',
      disponivel: true,
      categoria: { id: 'cat-papelaria', nome: 'Papelaria' },
    });
    registrar('WARN', 'simulador.produto_duplicado', {
      produto_id: PRODUTO_ID,
      status: resposta.status,
    });
  },
};

const ORDEM = [
  'catalogo_produto',
  'checkout_aprovado',
  'erro_produto_404',
  'catalogo_lista',
  'checkout_recusado',
  'erro_conflito_409',
];

async function aguardarBorda() {
  for (let tentativa = 1; tentativa <= 60; tentativa += 1) {
    const resposta = await requisitar('GET', '/healthz');
    if (resposta.status === 200) return;
    await dormir(2000);
  }
  throw new Error('Caddy não respondeu /healthz em 120s');
}

async function aguardarProjecao() {
  // O pedido de aquecimento só conclui com pagamento quando a projeção de
  // produtos já consumiu o backfill do catálogo. Se ainda não estiver pronta,
  // espera e tenta de novo sem derrubar o simulador.
  for (let tentativa = 1; tentativa <= 40; tentativa += 1) {
    const pedido = await criarPedido();
    if (pedido) {
      const validacao = await validarPedido(pedido.id, TOKEN_APROVADO);
      if (validacao.status === 200 && validacao.body?.estado === 'Concluído') {
        registrar('INFO', 'simulador.pronto', {
          pedido_id: pedido.id,
          produto_id: PRODUTO_ID,
          intervalo_ms: INTERVALO_MS,
        });
        return;
      }
      registrar('WARN', 'simulador.aguardando_projecao', {
        status: validacao.status,
        estado: validacao.body?.estado ?? 'desconhecido',
      });
    }
    await dormir(3000);
  }
  registrar('WARN', 'simulador.iniciando_sem_projecao', {});
}

await aguardarBorda();
await aguardarProjecao();

let indice = 0;
for (;;) {
  const nome = ORDEM[indice % ORDEM.length];
  const inicio = Date.now();
  try {
    await cenarios[nome]();
  } catch (erro) {
    registrar('ERROR', 'simulador.erro_inesperado', {
      cenario: nome,
      erro: erro.message,
    });
  }
  const duracao = Date.now() - inicio;
  indice += 1;
  await dormir(Math.max(250, INTERVALO_MS - duracao));
}
