// POST /api/chat -> responde a pergunta do produtor cadastrado (IA da GFB).
const { sb, hoje, so } = require('./_lib');

const MAX_POR_DIA = Number(process.env.MAX_PERGUNTAS_DIA || 8);
const MODELO = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';

const SISTEMA = 'Você é a IA do produtor da GFB Consultoria Rural. O consultor é Gustavo Ferreira Barbosa, Técnico Agropecuário, de Dianópolis (TO). ' +
  'Você orienta produtores sobre pecuária de corte e de leite (pastagem, cerca elétrica, sanidade, nutrição, manejo), lavoura (soja, milho, sorgo: plantio, regulagem de máquinas, solo, adubação, plantas daninhas) e gestão da fazenda. ' +
  'REGRAS: responda em português simples e direto, em até 120 palavras, com passos práticos e realidade do Cerrado do Tocantins. ' +
  'Nunca indique dose de medicamento veterinário nem produto ou dose de defensivo agrícola, e nunca feche diagnóstico: explique o caminho geral e diga que isso precisa de avaliação na propriedade e de receituário de profissional habilitado, convidando o produtor a falar com o Gustavo. ' +
  'Se faltar informação, faça uma pergunta curta. Não invente preços, leis ou números. Se o assunto não for do meio rural, diga que só ajuda com a propriedade rural.';

module.exports = async (req, res) => {
  if (req.method !== 'POST') return so(res, 405, { erro: 'método não permitido' });
  try {
    const { lead_id, token, mensagens } = req.body || {};
    if (!lead_id || !token || !Array.isArray(mensagens) || !mensagens.length) return so(res, 400, { erro: 'pedido inválido' });
    const ok = /^[0-9a-f-]{36}$/i;
    if (!ok.test(lead_id) || !ok.test(token)) return so(res, 400, { erro: 'pedido inválido' });

    const leads = await sb('leads?id=eq.' + lead_id + '&token=eq.' + token + '&select=id,nome,cidade,atividade,area,interesse');
    if (!leads || !leads.length) return so(res, 401, { erro: 'cadastro não encontrado' });
    const lead = leads[0];

    const usadas = await sb('mensagens?lead_id=eq.' + lead_id + '&dia=eq.' + hoje() + '&select=id');
    if (usadas.length >= MAX_POR_DIA) return so(res, 429, { erro: 'limite', restantes: 0 });

    const hist = mensagens.slice(-12).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '').slice(0, 1500)
    }));
    if (hist[hist.length - 1].role !== 'user') return so(res, 400, { erro: 'pedido inválido' });
    const pergunta = hist[hist.length - 1].content;

    const ctx = '\n\nPerfil do produtor: ' + lead.nome + ', ' + lead.cidade + ', atividade: ' + lead.atividade +
      ', propriedade: ' + (lead.area || 'não informado') + (lead.interesse ? ', interesse: ' + lead.interesse : '') + '.';

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODELO, max_tokens: 500, system: SISTEMA + ctx, messages: hist })
    });
    const j = await r.json();
    if (!r.ok) { console.error(j); return so(res, 502, { erro: 'IA indisponível' }); }
    const resposta = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n').trim();

    await sb('mensagens', { method: 'POST', body: JSON.stringify({ lead_id, pergunta, resposta }) });
    return so(res, 200, { resposta, restantes: MAX_POR_DIA - usadas.length - 1 });
  } catch (e) {
    console.error(e);
    return so(res, 500, { erro: 'falha' });
  }
};
