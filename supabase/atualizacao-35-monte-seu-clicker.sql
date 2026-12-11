-- =====================================================================
-- ATUALIZAÇÃO 35 — 🖐️ MONTE SEU CLICKER (Vitra Clicks)
-- Rodar UMA vez no SQL Editor. Não apaga nada.
-- 1) Cria o lugar onde ficam as peças, acessórios, cores, kits e preços.
-- 2) Já cadastra na VitraForma o que está no projeto (PDF Vitra Clicks),
--    com o montador LIGADO — só se ela ainda não tiver montador.
--    Depois é só ajustar tudo no painel → "🖐️ Monte seu clicker".
-- =====================================================================
alter table lojas add column if not exists montador jsonb;

update lojas set montador = '{"ativo":true,"titulo":"Monte seu clicker","subtitulo":"Escolha a peça, os acessórios e as cores. O valor aparece na hora!","marca":"Vitra Clicks","tipos":{"clicker":true,"chaveiro":true},"letras":{"ativo":true,"preco":1.5,"max":8,"rotulo":"Letras / nome"},"cores":[{"id":"lilas","nome":"Lilás","hex":"#b79cf0","ativa":true},{"id":"rosa","nome":"Rosa","hex":"#ff9fc4","ativa":true},{"id":"amarelo","nome":"Amarelo","hex":"#ffd45e","ativa":true},{"id":"verde","nome":"Verde-água","hex":"#8fe3c8","ativa":true},{"id":"azul","nome":"Azul","hex":"#8ab8ff","ativa":true},{"id":"branco","nome":"Branco","hex":"#ffffff","ativa":true},{"id":"preto","nome":"Preto","hex":"#2b2b2b","ativa":true},{"id":"roxo","nome":"Roxo","hex":"#6b3fd4","ativa":true}],"bases":[{"id":"pop","codigo":"VC-CL-001","nome":"Pop Clicker","tipo":"clicker","preco":12,"forma":"redondo","limite":6,"cores":[],"letras":true,"ativa":true,"sobEncomenda":false},{"id":"cubo","codigo":"VC-CL-002","nome":"Cubo Clicker","tipo":"clicker","preco":15,"forma":"quadrado","limite":6,"cores":[],"letras":true,"ativa":true,"sobEncomenda":false},{"id":"pata","codigo":"VC-CL-003","nome":"Pata Clicker","tipo":"clicker","preco":14,"forma":"pata","limite":6,"cores":[],"letras":false,"ativa":true,"sobEncomenda":false},{"id":"controle","codigo":"VC-CL-004","nome":"Controle","tipo":"clicker","preco":16,"forma":"controle","limite":6,"cores":[],"letras":false,"ativa":true,"sobEncomenda":false},{"id":"ch-coracao","codigo":"VC-CH-001","nome":"Base Coração","tipo":"chaveiro","preco":8,"forma":"coracao","limite":4,"cores":[],"letras":true,"ativa":true,"sobEncomenda":false},{"id":"ch-nome","codigo":"VC-CH-002","nome":"Base Nome","tipo":"chaveiro","preco":10,"forma":"nuvem","limite":4,"cores":[],"letras":true,"ativa":true,"sobEncomenda":false}],"acessorios":[{"id":"coracao","codigo":"VC-AC-001","nome":"Coração","preco":2,"emoji":"❤️","grupo":"simbolo","cores":[],"ativa":true,"sobEncomenda":false},{"id":"estrela","codigo":"VC-AC-002","nome":"Estrela","preco":2,"emoji":"⭐","grupo":"simbolo","cores":[],"ativa":true,"sobEncomenda":false},{"id":"flor","codigo":"VC-AC-003","nome":"Flor","preco":2.5,"emoji":"🌸","grupo":"simbolo","cores":[],"ativa":true,"sobEncomenda":false},{"id":"laco","codigo":"VC-AC-004","nome":"Laço","preco":2.5,"emoji":"🎀","grupo":"simbolo","cores":[],"ativa":true,"sobEncomenda":false},{"id":"patinha","codigo":"VC-AC-005","nome":"Patinha","preco":2,"emoji":"🐾","grupo":"simbolo","cores":[],"ativa":true,"sobEncomenda":false},{"id":"raio","codigo":"VC-AC-006","nome":"Raio","preco":2,"emoji":"⚡","grupo":"simbolo","cores":[],"ativa":true,"sobEncomenda":false},{"id":"argola","codigo":"VC-CP-001","nome":"Argola","preco":2,"emoji":"⭕","grupo":"complemento","cores":["-"],"ativa":true,"sobEncomenda":false},{"id":"mosquetao","codigo":"VC-CP-002","nome":"Mosquetão","preco":3,"emoji":"🔗","grupo":"complemento","cores":["-"],"ativa":true,"sobEncomenda":false}],"kits":[{"id":"fofurinha","nome":"Kit Fofurinha","descricao":"Pata + coração, laço e flor","baseId":"pata","corBase":"rosa","acessorios":{"coracao":1,"laco":1,"flor":1},"desconto":10,"ativo":true,"doMes":true},{"id":"gamer","nome":"Kit Gamer","descricao":"Controle + raio e estrela","baseId":"controle","corBase":"roxo","acessorios":{"raio":1,"estrela":1},"desconto":10,"ativo":true},{"id":"nome","nome":"Kit Meu Nome","descricao":"Base nome + mosquetão","baseId":"ch-nome","corBase":"lilas","acessorios":{"mosquetao":1},"letras":"ANA","desconto":10,"ativo":true}],"aviso":"Contém peças pequenas. Não indicado para menores de 3 anos.","prazo":"Produzido sob encomenda · prazo confirmado no WhatsApp","galeria":[],"surpresa":{"ativo":true,"preco":12,"descricao":"A gente monta um clicker surpresa pra você (pode ter seu nome!) e você paga menos 🎁"},"faixasQtd":[{"min":5,"pct":10},{"min":10,"pct":15},{"min":20,"pct":20}],"corDesejada":true,"lembrancinhas":true,"cuidados":"Não deixe no sol forte nem dentro do carro quente. Limpe com pano úmido. Contém peças pequenas: não indicado para menores de 3 anos. Clique à vontade! 💜","cupomVolta":"VOLTEI"}'::jsonb
where slug = 'vitraforma' and montador is null;

-- ---------------------------------------------------------------------
-- 🏷️ CUPONS "SÓ CLICKER" E "SÓ PRIMEIRA COMPRA"
-- ---------------------------------------------------------------------
alter table cupons add column if not exists so_clicker boolean not null default false;
alter table cupons add column if not exists primeira boolean not null default false;

drop function if exists validar_cupom(uuid, text);
create or replace function validar_cupom(p_loja uuid, p_codigo text)
returns table (codigo text, tipo text, valor numeric, minimo numeric, so_clicker boolean, primeira boolean)
language sql stable security definer set search_path = public
as $$
  select c.codigo, c.tipo, c.valor, c.minimo, c.so_clicker, c.primeira from cupons c
  where c.loja_id = p_loja and upper(c.codigo) = upper(trim(p_codigo)) and c.ativo
    and (c.validade is null or c.validade >= current_date)
  limit 1
$$;
grant execute on function validar_cupom(uuid, text) to anon, authenticated;

-- 🖐️ Cupom CLICKERVITRA: 10% na primeira compra, só com clickers no carrinho
--    (mude o valor em painel → Cupons, se quiser)
insert into cupons (loja_id, codigo, tipo, valor, so_clicker, primeira)
select id, 'CLICKERVITRA', 'porcentagem', 10, true, true from lojas where slug = 'vitraforma'
on conflict (loja_id, codigo) do nothing;

-- 🎟️ Cupom VOLTEI (vai impresso no cartão de cuidados do clicker): 10% na próxima compra
insert into cupons (loja_id, codigo, tipo, valor)
select id, 'VOLTEI', 'porcentagem', 10 from lojas where slug = 'vitraforma'
on conflict (loja_id, codigo) do nothing;

-- 📸 Instagram certo da VitraForma (aparece nos Stories, links e cartões)
update lojas set instagram = 'vitraforma' where slug = 'vitraforma';
