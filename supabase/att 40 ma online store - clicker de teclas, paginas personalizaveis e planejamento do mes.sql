-- =====================================================================
-- att 40 ma online store - clicker de teclas, páginas personalizáveis e planejamento do mês
-- Rodar UMA vez no SQL Editor DA LOJA (MA Online Store), depois da att 37.
-- (A 38 e a 39 não têm SQL.) Não apaga nada. Pode rodar de novo.
--
-- 1) Lugar para guardar a personalização das páginas (painel →
--    "📄 Páginas da loja"). Vazio = a página usa os textos padrão.
-- 2) 📒 REGISTRO DAS ATUALIZAÇÕES: a partir de agora cada SQL anota o
--    próprio nome aqui. Para ver qual foi a última que rodou neste banco:
--      select * from atualizacoes_sql order by rodada_em desc;
-- =====================================================================
alter table lojas add column if not exists paginas jsonb;

create table if not exists atualizacoes_sql (
  nome text primary key,
  rodada_em timestamptz not null default now()
);
alter table atualizacoes_sql enable row level security; -- só aparece aqui no SQL Editor

insert into atualizacoes_sql (nome) values ('att 40 ma online store - clicker de teclas, paginas personalizaveis e planejamento do mes')
on conflict (nome) do update set rodada_em = now();

select * from atualizacoes_sql order by rodada_em desc;
