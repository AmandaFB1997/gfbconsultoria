// POST /api/lead  -> grava o cadastro do produtor e avisa o Gustavo no WhatsApp.
const { sb, so } = require('./_lib');

function limpa(v, max) { return String(v || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }

async function avisaGustavo(texto) {
  // Z-API (opcional). Sem as variáveis, o cadastro é salvo e o aviso fica só no painel do Supabase.
  const { ZAPI_INSTANCE, ZAPI_TOKEN, ZAPI_CLIENT_TOKEN, GUSTAVO_WHATSAPP } = process.env;
  if (!ZAPI_INSTANCE || !ZAPI_TOKEN || !GUSTAVO_WHATSAPP) return false;
  const r = await fetch('https://api.z-api.io/instances/' + ZAPI_INSTANCE + '/token/' + ZAPI_TOKEN + '/send-text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Client-Token': ZAPI_CLIENT_TOKEN || '' },
    body: JSON.stringify({ phone: GUSTAVO_WHATSAPP, message: texto })
  });
  return r.ok;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return so(res, 405, { erro: 'método não permitido' });
  try {
    const b = req.body || {};
    const nome = limpa(b.nome, 80), cidade = limpa(b.cidade, 80), atividade = limpa(b.atividade, 60);
    const area = limpa(b.area, 40), interesse = limpa(b.interesse, 400);
    const zap = String(b.whatsapp || '').replace(/\D/g, '');
    if (nome.length < 2 || cidade.length < 2 || !atividade || zap.length < 10 || zap.length > 13 || b.aceite !== true) {
      return so(res, 400, { erro: 'dados inválidos' });
    }
    const [lead] = await sb('leads', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ nome, whatsapp: zap, cidade, atividade, area, interesse, aceite_em: new Date().toISOString() })
    });
    const resumo = 'Novo cadastro no site GFB\nNome: ' + nome + '\nWhatsApp: ' + b.whatsapp + '\nCidade: ' + cidade +
      '\nAtividade: ' + atividade + '\nPropriedade: ' + area + (interesse ? '\nInteresse: ' + interesse : '');
    let notificado = false;
    try { notificado = await avisaGustavo(resumo); } catch (e) { notificado = false; }
    if (notificado) await sb('leads?id=eq.' + lead.id, { method: 'PATCH', body: JSON.stringify({ avisado_em: new Date().toISOString() }) });
    return so(res, 200, { id: lead.id, token: lead.token, notificado, resumo });
  } catch (e) {
    console.error(e);
    return so(res, 500, { erro: 'falha ao registrar' });
  }
};
