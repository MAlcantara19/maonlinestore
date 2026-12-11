-- =====================================================================
-- ATUALIZAÇÃO 36 — 💰 CASHBACK, 🤝 INDIQUE E GANHE, 📸 ORÇAMENTO POR FOTO,
-- ⭐ AVALIAÇÃO COM FOTO, 🚚 FRETE GRÁTIS, 🎟️ CLUBE e 🏆 MAIS MONTADOS
-- Rodar UMA vez no SQL Editor (DEPOIS da 35). Não apaga nada.
-- Tudo começa DESLIGADO (0 ou vazio): ligue em painel → Configurações →
-- "Cashback, indicação e frete grátis". A VitraForma já vem ligada.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Configurações novas da loja
-- ---------------------------------------------------------------------
alter table lojas add column if not exists cashback_pct numeric(5,2) not null default 0;            -- % de volta em toda compra entregue
alter table lojas add column if not exists cashback_avaliacao_pct numeric(5,2) not null default 0;  -- % de volta por avaliar com foto
alter table lojas add column if not exists cashback_indicacao_pct numeric(5,2) not null default 0;  -- % para quem indicou (quando o amigo recebe)
alter table lojas add column if not exists indicado_pct int;                                        -- desconto do amigo indicado (1ª compra)
alter table lojas add column if not exists frete_gratis_acima numeric(10,2);                        -- vazio = sem frete grátis
alter table lojas add column if not exists clube jsonb;                                             -- 🎟️ clube/assinatura (painel)

update lojas set cashback_pct = 5, cashback_avaliacao_pct = 5, cashback_indicacao_pct = 10, indicado_pct = 10
where slug = 'vitraforma' and cashback_pct = 0;

-- ---------------------------------------------------------------------
-- 2) 💰 CASHBACK: um "extrato" por WhatsApp (créditos + e usos −)
-- ---------------------------------------------------------------------
create table if not exists cashback (
  id        bigserial primary key,
  loja_id   uuid not null references lojas(id) on delete cascade,
  telefone  text not null,               -- 9 últimos dígitos do WhatsApp
  valor     numeric(10,2) not null,      -- positivo = ganhou, negativo = usou
  motivo    text not null,               -- compra | avaliacao | indicacao | uso | ajuste
  pedido_id uuid references pedidos(id) on delete set null,
  criado_em timestamptz not null default now(),
  unique (pedido_id, motivo)
);
alter table cashback enable row level security;
drop policy if exists "cashback_admin" on cashback;
create policy "cashback_admin" on cashback for all to authenticated using (pode_editar(loja_id)) with check (pode_editar(loja_id));
create index if not exists cashback_loja_fone on cashback (loja_id, telefone);

alter table pedidos add column if not exists cashback_usado numeric(10,2);

-- Saldo (o cliente só vê o número, nada mais)
create or replace function saldo_cashback(p_slug text, p_telefone text) returns numeric
language sql stable security definer set search_path = public
as $$
  select coalesce(sum(c.valor), 0) from cashback c join lojas l on l.id = c.loja_id
  where l.slug = p_slug and c.telefone = right(regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g'), 9)
    and length(regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g')) >= 10;
$$;
grant execute on function saldo_cashback(text, text) to anon, authenticated;

-- Usa o saldo num pedido recém-criado (o banco confere tudo)
create or replace function usar_cashback(p_codigo text, p_valor numeric) returns boolean
language plpgsql security definer set search_path = public
as $$
declare v pedidos%rowtype; v_fone text; v_saldo numeric;
begin
  select * into v from pedidos where codigo = upper(trim(p_codigo)) and criado_em > now() - interval '15 minutes';
  if v.id is null or v.cliente_whatsapp is null or p_valor <= 0 then return false; end if;
  v_fone := right(regexp_replace(v.cliente_whatsapp, '\D', '', 'g'), 9);
  select coalesce(sum(valor), 0) into v_saldo from cashback where loja_id = v.loja_id and telefone = v_fone;
  if v_saldo < p_valor then return false; end if;
  insert into cashback (loja_id, telefone, valor, motivo, pedido_id) values (v.loja_id, v_fone, -round(p_valor, 2), 'uso', v.id)
  on conflict (pedido_id, motivo) do nothing;
  update pedidos set cashback_usado = round(p_valor, 2) where id = v.id;
  return true;
end $$;
grant execute on function usar_cashback(text, numeric) to anon, authenticated;

-- Ao marcar o pedido como ENTREGUE: credita o cashback da compra e o de
-- quem indicou (uma vez só por pedido; se voltar a etapa, não duplica)
create or replace function creditar_cashback() returns trigger
language plpgsql security definer set search_path = public
as $$
declare l lojas%rowtype; v_fone text; v_base numeric;
begin
  if new.status <> 'entregue' or coalesce(old.status, '') = 'entregue' or new.tipo <> 'pedido' or coalesce(new.teste, false) then return new; end if;
  select * into l from lojas where id = new.loja_id;
  v_base := greatest(coalesce(new.total, 0) - coalesce(new.frete, 0), 0);
  if new.cliente_whatsapp is not null and l.cashback_pct > 0 then
    v_fone := right(regexp_replace(new.cliente_whatsapp, '\D', '', 'g'), 9);
    insert into cashback (loja_id, telefone, valor, motivo, pedido_id) values (new.loja_id, v_fone, round(v_base * l.cashback_pct / 100, 2), 'compra', new.id)
    on conflict (pedido_id, motivo) do nothing;
  end if;
  if new.indicado_por is not null and l.cashback_indicacao_pct > 0 then
    insert into cashback (loja_id, telefone, valor, motivo, pedido_id) values (new.loja_id, new.indicado_por, round(v_base * l.cashback_indicacao_pct / 100, 2), 'indicacao', new.id)
    on conflict (pedido_id, motivo) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists creditar_cashback on pedidos;
create trigger creditar_cashback after update of status on pedidos for each row execute function creditar_cashback();

-- ---------------------------------------------------------------------
-- 3) 🤝 INDIQUE E GANHE: quantos amigos compraram pelo seu link
-- ---------------------------------------------------------------------
create or replace function minhas_indicacoes(p_slug text, p_telefone text) returns table (amigos bigint, entregues bigint, ganho numeric)
language sql stable security definer set search_path = public
as $$
  with f as (select right(regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g'), 9) as fone),
       l as (select id from lojas where slug = p_slug)
  select (select count(*) from pedidos p, f, l where p.loja_id = l.id and p.indicado_por = f.fone and p.tipo = 'pedido'),
         (select count(*) from pedidos p, f, l where p.loja_id = l.id and p.indicado_por = f.fone and p.status = 'entregue'),
         (select coalesce(sum(c.valor), 0) from cashback c, f, l where c.loja_id = l.id and c.telefone = f.fone and c.motivo = 'indicacao');
$$;
grant execute on function minhas_indicacoes(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 4) ⭐ AVALIAÇÃO COM FOTO depois da entrega (+ cashback de agradecimento)
--    Entra escondida: aparece no site quando vocês aprovarem na aba 💬 Avaliações.
-- ---------------------------------------------------------------------
-- (a avaliação antiga continua funcionando; esta é a nova, com foto e prêmio)
-- Devolve o cashback ganho (0 se não tiver), ou -1 se não deu para avaliar.
create or replace function avaliar_pedido_foto(p_codigo text, p_estrelas int, p_texto text, p_nome text, p_foto text)
returns numeric
language plpgsql security definer set search_path = public
as $$
declare v pedidos%rowtype; l lojas%rowtype; v_premio numeric := 0;
begin
  select * into v from pedidos where codigo = upper(trim(p_codigo));
  if v.id is null or v.status <> 'entregue' or v.avaliado then return -1; end if;
  if p_estrelas not between 1 and 5 or length(coalesce(trim(p_texto), '')) < 3 then return -1; end if;
  if p_foto is not null and p_foto !~ '^https://[a-z0-9.-]+\.supabase\.co/storage/' then p_foto := null; end if;
  insert into avaliacoes (loja_id, nome, texto, foto_url, estrelas, ativo)
  values (v.loja_id, left(coalesce(nullif(trim(p_nome), ''), v.cliente_nome), 60), left(trim(p_texto), 600), p_foto, p_estrelas, false);
  update pedidos set avaliado = true where id = v.id;
  select * into l from lojas where id = v.loja_id;
  if l.cashback_avaliacao_pct > 0 and v.cliente_whatsapp is not null and p_foto is not null then
    v_premio := round(greatest(coalesce(v.total, 0) - coalesce(v.frete, 0), 0) * l.cashback_avaliacao_pct / 100, 2);
    insert into cashback (loja_id, telefone, valor, motivo, pedido_id)
    values (v.loja_id, right(regexp_replace(v.cliente_whatsapp, '\D', '', 'g'), 9), v_premio, 'avaliacao', v.id)
    on conflict (pedido_id, motivo) do nothing;
  end if;
  return v_premio;
end $$;
grant execute on function avaliar_pedido_foto(text, int, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 5) 📸 ENVIO DE FOTOS/ARQUIVOS PELO CLIENTE (orçamento por foto, STL e
--    foto da avaliação) — só na pasta "publico/" do armazenamento.
-- ---------------------------------------------------------------------
drop policy if exists "publico_enviar" on storage.objects;
create policy "publico_enviar" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'produtos' and name like 'publico/%');

-- ---------------------------------------------------------------------
-- 6) 🏆 MAIS MONTADOS da semana (Monte seu clicker)
-- ---------------------------------------------------------------------
create or replace function mais_montados(p_slug text, p_dias int default 30) returns table (nome text, vezes bigint)
language sql stable security definer set search_path = public
as $$
  select regexp_replace(i->>'nome', '^🖐️\s*', '') as nome, sum(coalesce((i->>'quantidade')::int, 1)) as vezes
  from pedidos p join lojas l on l.id = p.loja_id
  cross join lateral jsonb_array_elements(p.itens) i
  where l.slug = p_slug and p.status <> 'cancelado' and not p.teste
    and p.criado_em > now() - make_interval(days => least(greatest(p_dias, 1), 365))
    and (i->>'nome') like '🖐️%'
  group by 1 order by vezes desc limit 5;
$$;
grant execute on function mais_montados(text, int) to anon, authenticated;
