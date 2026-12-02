// Smoke runtime da borda (ADR-0022): sondas positivas, negativas e de política.
// Uso: node scripts/verify-borda.mjs [--rate-limit]
// A stack precisa estar no ar; BORDA_URL/OPS_URL permitem trocar os endpoints.

const base = process.env.BORDA_URL ?? 'http://localhost:8080';
const ops = process.env.OPS_URL ?? 'http://127.0.0.1:8081';
const checkRateLimit = process.argv.includes('--rate-limit');

const failures = [];
const results = [];
const check = (name, ok, detail) => {
  results.push(`${ok ? 'ok' : 'FALHA'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(`${name}: ${detail}`);
};

async function request(url, init = {}) {
  const response = await fetch(url, { redirect: 'manual', ...init });
  const text = await response.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = undefined;
  }
  return { status: response.status, headers: response.headers, text, json };
}

try {
  const health = await request(`${base}/healthz`);
  check('saúde pública', health.status === 200 && health.text.trim() === 'ok', `${health.status} ${health.text.trim()}`);

  const opsHealth = await request(`${ops}/healthz`);
  check('saúde operacional em loopback', opsHealth.status === 200 && opsHealth.text.trim() === 'ok', `${opsHealth.status} ${opsHealth.text.trim()}`);

  const produtos = await request(`${base}/produtos`);
  const produtosOk =
    produtos.status === 200 &&
    Array.isArray(produtos.json?.produtos) &&
    produtos.json.produtos.length > 0;
  check('GET /produtos via Caddy -> Kong -> catálogo', produtosOk, `${produtos.status}`);
  check(
    'cadeia Caddy -> Kong visível em Via',
    /caddy/i.test(produtos.headers.get('via') ?? '') && /kong/i.test(produtos.headers.get('via') ?? ''),
    produtos.headers.get('via') ?? 'sem header Via',
  );

  const primeiroProduto = produtos.json?.produtos?.[0]?.id;
  if (primeiroProduto) {
    const detalhe = await request(`${base}/produtos/${encodeURIComponent(primeiroProduto)}`);
    check(
      'prefixo de rota do Kong (/produtos cobre /produtos/{id})',
      detalhe.status === 200 && detalhe.json?.produto?.id === primeiroProduto,
      `${detalhe.status}`,
    );
  } else {
    check('prefixo de rota do Kong (/produtos cobre /produtos/{id})', false, 'sem produto semeado para sondar');
  }

  const pedidos = await request(`${base}/pedidos`);
  check('GET /pedidos chega ao serviço (405 esperado)', pedidos.status === 405, `${pedidos.status}`);
  const limite = pedidos.headers.get('ratelimit-limit');
  check('rate limit do Kong anunciado no cabeçalho', Boolean(limite && Number(limite) > 0), `Ratelimit-Limit: ${limite ?? 'ausente'}`);

  for (const path of ['/nao-existe', '/pagamentos', '/pagamentos/webhook', '/cde', '/admin', '/metrics', '/kong']) {
    const negado = await request(`${base}${path}`);
    check(`rota negada ${path}`, negado.status === 404, `${negado.status}`);
  }

  if (checkRateLimit) {
    let status = 0;
    let retryAfter;
    for (let i = 0; i < 80; i += 1) {
      const tentativa = await request(`${base}/pedidos`);
      status = tentativa.status;
      retryAfter = tentativa.headers.get('retry-after');
      if (status === 429) break;
    }
    check('429 do rate limit com Retry-After', status === 429 && Boolean(retryAfter), `${status} Retry-After: ${retryAfter ?? 'ausente'}`);
  }
} catch (error) {
  check('conectividade com a borda', false, error instanceof Error ? error.message : String(error));
}

for (const line of results) console.log(line);
if (failures.length) {
  console.error(`verify-borda: falhou (${failures.length})`);
  process.exit(1);
}
console.log(`verify-borda: ok (${results.length} verificações${checkRateLimit ? ', incluindo 429' : ''})`);
