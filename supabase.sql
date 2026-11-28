-- Rode no SQL Editor do Supabase (projeto novo da GFB).
create extension if not exists pgcrypto;

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  token uuid not null default gen_random_uuid(),
  nome text not null,
  whatsapp text not null,
  cidade text not null,
  atividade text not null,
  area text,
  interesse text,
  aceite_em timestamptz not null,
  avisado_em timestamptz,
  criado_em timestamptz not null default now()
);

create table if not exists mensagens (
  id bigserial primary key,
  lead_id uuid not null references leads(id) on delete cascade,
  dia date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  pergunta text not null,
  resposta text not null,
  criado_em timestamptz not null default now()
);
create index if not exists mensagens_lead_dia on mensagens (lead_id, dia);

-- Sem políticas públicas: só as funções do servidor (chave service role) leem e gravam.
alter table leads enable row level security;
alter table mensagens enable row level security;

-- Permissões necessárias em projetos Supabase novos (a API usa a service_role)
grant usage on schema public to service_role;
grant select, insert, update, delete on public.leads to service_role;
grant select, insert, update, delete on public.mensagens to service_role;
grant usage, select on all sequences in schema public to service_role;
