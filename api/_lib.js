// Utilitários compartilhados das funções da Vercel (sem dependências externas).
const SB_URL = process.env.SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function sbHeaders(extra) {
  return Object.assign({ apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' }, extra || {});
}

async function sb(path, opts) {
  const r = await fetch(SB_URL + '/rest/v1/' + path, Object.assign({}, opts, { headers: sbHeaders(opts && opts.headers) }));
  const txt = await r.text();
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + txt.slice(0, 200));
  return txt ? JSON.parse(txt) : null;
}

function hoje() {
  // data de hoje no fuso de Brasília (UTC-3), formato YYYY-MM-DD
  return new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
}

function so(res, status, body) {
  res.status(status).setHeader('Cache-Control', 'no-store').json(body);
}

module.exports = { sb, hoje, so };
