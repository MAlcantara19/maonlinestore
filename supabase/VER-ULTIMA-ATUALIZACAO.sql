-- =====================================================================
-- QUAL FOI A ÚLTIMA ATUALIZAÇÃO RODADA NA LOJA? (só LÊ, não muda nada)
-- Cole no SQL Editor do Supabase DA LOJA e clique em Run.
-- (att 20 a 40 ma online store; a 38, 39, 41 e 42 não têm SQL. Da 40 em diante também dá: select * from atualizacoes_sql order by rodada_em desc;) Cada linha diz se a atualização está no banco (✅) ou falta (❌).
-- A "próxima a rodar" é a primeira ❌ da lista.
-- =====================================================================
with checagem(atualizacao, ok) as (values
  (20, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'produtos' and column_name = 'promocao_pct')),
  (21, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'variacoes' and column_name = 'estoque')),
  (22, exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'criar_loja')),
  (23, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'pedidos' and column_name = 'cliente_whatsapp')),
  (24, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'lojas' and column_name = 'calculadora_3d')),
  (25, exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'movimentacoes')),
  (26, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'pedidos' and column_name = 'pagamento_status')),
  (27, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'lojas' and column_name = 'meta_mensal')),
  (28, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'lojas' and column_name = 'desconto_pix')),
  (29, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'pedidos' and column_name = 'fotos_producao')),
  (30, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'lojas' and column_name = 'presente')),
  (31, exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'push_inscricoes')),
  (32, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'lojas' and column_name = 'contagem_ate')),
  (33, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'buscas' and column_name = 'resultados')),
  (34, exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'listas_presentes')),
  (35, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'lojas' and column_name = 'montador')),
  (36, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'lojas' and column_name = 'cashback_pct')),
  (37, exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'creditar_cashback' and pg_get_functiondef(p.oid) like '%cancelado%')),
  (40, exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'lojas' and column_name = 'paginas'))
)
select atualizacao,
       case when ok then '✅ já rodada' else '❌ falta rodar' end as situacao,
       'supabase/att ' || lpad(atualizacao::text, 2, '0') || ' ma online store - ....sql' as arquivo
from checagem
order by atualizacao;
