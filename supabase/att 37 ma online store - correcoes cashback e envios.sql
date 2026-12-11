-- =====================================================================
-- att 37 ma online store - correções do cashback e dos envios de arquivo
-- Rodar UMA vez no SQL Editor DA LOJA (DEPOIS da 36). Não apaga dados.
-- Pode rodar de novo sem problema.
--
-- 1) 💰 Pedido CANCELADO devolve tudo certinho:
--      - o cashback que o cliente USOU volta para o saldo dele
--      - o cashback que ele GANHOU (compra, avaliação) e o de quem indicou
--        é retirado (antes ficava, mesmo com o pedido cancelado)
-- 2) 🤝 Ninguém ganha cashback de indicação indicando a si mesmo
-- 3) 💰 Usar cashback só em pedido de verdade (não em orçamento nem cancelado)
-- 4) 📸 Envio de arquivos pelo cliente (orçamento e avaliação): só fotos
--    e arquivos 3D. Antes dava para mandar QUALQUER arquivo para o
--    armazenamento da loja (risco de abuso e de encher o espaço).
-- =====================================================================

do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'lojas' and column_name = 'cashback_pct') then
    raise exception 'Rode antes a att 36 ma online store - cashback indicacao orcamento clube.sql';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 1 e 2) Cashback ao ENTREGAR e ao CANCELAR
-- ---------------------------------------------------------------------
create or replace function creditar_cashback() returns trigger
language plpgsql security definer set search_path = public
as $$
declare l lojas%rowtype; v_fone text; v_base numeric;
begin
  if new.tipo <> 'pedido' or coalesce(new.teste, false) then return new; end if;

  -- ❌ Cancelou: apaga os créditos e o uso deste pedido (o saldo volta ao normal)
  if new.status = 'cancelado' and coalesce(old.status, '') <> 'cancelado' then
    delete from cashback where pedido_id = new.id;
    return new;
  end if;

  -- ✅ Entregou: credita uma vez só por pedido
  if new.status <> 'entregue' or coalesce(old.status, '') = 'entregue' then return new; end if;
  select * into l from lojas where id = new.loja_id;
  v_base := greatest(coalesce(new.total, 0) - coalesce(new.frete, 0), 0);
  v_fone := case when new.cliente_whatsapp is null then null else right(regexp_replace(new.cliente_whatsapp, '\D', '', 'g'), 9) end;
  if v_fone is not null and l.cashback_pct > 0 then
    insert into cashback (loja_id, telefone, valor, motivo, pedido_id) values (new.loja_id, v_fone, round(v_base * l.cashback_pct / 100, 2), 'compra', new.id)
    on conflict (pedido_id, motivo) do nothing;
  end if;
  -- indicação: só se quem indicou NÃO for o próprio cliente
  if new.indicado_por is not null and new.indicado_por is distinct from v_fone and l.cashback_indicacao_pct > 0 then
    insert into cashback (loja_id, telefone, valor, motivo, pedido_id) values (new.loja_id, new.indicado_por, round(v_base * l.cashback_indicacao_pct / 100, 2), 'indicacao', new.id)
    on conflict (pedido_id, motivo) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists creditar_cashback on pedidos;
create trigger creditar_cashback after update of status on pedidos for each row execute function creditar_cashback();

-- ---------------------------------------------------------------------
-- 3) Usar cashback: só em pedido (não orçamento), não cancelado, de teste ou já usado
-- ---------------------------------------------------------------------
create or replace function usar_cashback(p_codigo text, p_valor numeric) returns boolean
language plpgsql security definer set search_path = public
as $$
declare v pedidos%rowtype; v_fone text; v_saldo numeric;
begin
  select * into v from pedidos where codigo = upper(trim(p_codigo)) and criado_em > now() - interval '15 minutes';
  if v.id is null or v.cliente_whatsapp is null or p_valor is null or p_valor <= 0 then return false; end if;
  if v.tipo <> 'pedido' or v.status = 'cancelado' or coalesce(v.teste, false) or v.cashback_usado is not null then return false; end if;
  v_fone := right(regexp_replace(v.cliente_whatsapp, '\D', '', 'g'), 9);
  select coalesce(sum(valor), 0) into v_saldo from cashback where loja_id = v.loja_id and telefone = v_fone;
  if v_saldo < p_valor then return false; end if;
  insert into cashback (loja_id, telefone, valor, motivo, pedido_id) values (v.loja_id, v_fone, -round(p_valor, 2), 'uso', v.id)
  on conflict (pedido_id, motivo) do nothing;
  update pedidos set cashback_usado = round(p_valor, 2) where id = v.id;
  return true;
end $$;
grant execute on function usar_cashback(text, numeric) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 4) Envio pelo cliente: só fotos e arquivos 3D, dentro de "publico/"
-- ---------------------------------------------------------------------
drop policy if exists "publico_enviar" on storage.objects;
create policy "publico_enviar" on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'produtos'
    and name like 'publico/%'
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif', 'stl', '3mf', 'obj', 'step', 'stp')
  );
