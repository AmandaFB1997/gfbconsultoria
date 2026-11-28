# GFB Consultoria Rural: site com IA do produtor

Site do Gustavo Ferreira Barbosa. O produtor se cadastra, o cadastro vai para o banco e para o WhatsApp do Gustavo, e só depois ele libera a IA.

## Estrutura
- `index.html` e `img/`: o site (HTML puro, sem build).
- `api/lead.js`: grava o cadastro no Supabase e avisa o Gustavo no WhatsApp (Z-API).
- `api/chat.js`: confere o cadastro, limita as perguntas por dia e chama a IA (API da Claude).
- `supabase.sql`: cria as tabelas `leads` e `mensagens`.
- `.env.example`: variáveis que vão no painel da Vercel.

## Passo a passo
1. **Repositório:** crie como **Private** no GitHub e suba todos os arquivos desta pasta.
2. **Supabase:** crie um projeto novo, abra o SQL Editor e rode o `supabase.sql`. Copie a URL do projeto e a chave `service_role` (Settings > API).
3. **Chave da IA:** crie uma chave em console.anthropic.com.
4. **Vercel:** importe o repositório (Framework: Other). Em Settings > Environment Variables, cadastre as variáveis do `.env.example`. Faça o deploy.
5. **Domínio:** em Settings > Domains adicione o domínio do Gustavo e aponte o DNS como a Vercel indicar.
6. **Aviso no WhatsApp (opcional):** crie uma instância na Z-API, conecte o número que vai enviar os avisos e preencha `ZAPI_INSTANCE`, `ZAPI_TOKEN`, `ZAPI_CLIENT_TOKEN` e `GUSTAVO_WHATSAPP`. Sem isso o cadastro é salvo normalmente e aparece na tabela `leads`.

## Antes de divulgar
- Trocar as fotos pelas originais, em alta resolução, sem texto por cima.
- Ter autorização das pessoas que aparecem nas fotos (o casal e o homem de chapéu).
- Incluir uma página de política de privacidade (LGPD) e linkar no checkbox do cadastro.
- Confirmar o número do WhatsApp, o e-mail e o Instagram.
- Próximo passo recomendado: confirmar o WhatsApp do produtor por código antes de liberar a IA, para evitar cadastro com número falso.

## Limites e custos
- `MAX_PERGUNTAS_DIA` (padrão 8) limita as perguntas por cadastro por dia.
- A IA orienta de forma geral. Ela não receita dose de medicamento nem de defensivo e não fecha diagnóstico (regra no `api/chat.js`).

Publicado na Vercel (AFBTech).

Chaves configuradas.
