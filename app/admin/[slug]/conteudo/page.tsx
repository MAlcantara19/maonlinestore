"use client";
// =====================================================================
// 📲 PAINEL — CONTEÚDO PARA STORIES / REELS (endereço: /admin/vitraforma/conteudo)
// Trends prontas ("O que dá pra comprar com R$ 10", "O que falta no seu
// Natal?", "Adivinha o preço"...) puxando os produtos do catálogo da loja.
// Sai em imagens e em vídeo, prontos para postar.
// =====================================================================
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import AreaAdmin from "@/components/admin/AreaAdmin";
import AbasLoja from "@/components/admin/AbasLoja";
import CarregarFontes from "@/components/CarregarFontes";
import GeradorConteudo from "@/components/admin/GeradorConteudo";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { precoMinimo } from "@/lib/formato";
import { comPromocao, promocaoAtiva } from "@/lib/promocao";
import { FONTES_CATALOGO } from "@/lib/catalogo";
import type { ProdutoConteudo } from "@/lib/conteudo";
import type { Produto } from "@/lib/tipos";

type Loja = { id: string; slug: string; nome: string; cor: string | null; logo_url: string | null; instagram: string | null };

export default function PainelConteudo() {
  return <AreaAdmin>{() => <Conteudo />}</AreaAdmin>;
}

function Conteudo() {
  const { slug } = useParams<{ slug: string }>();
  const [loja, setLoja] = useState<Loja | null>(null);
  const [produtos, setProdutos] = useState<ProdutoConteudo[] | null>(null);
  const [colecoes, setColecoes] = useState<{ id: string; nome: string }[]>([]);

  useEffect(() => {
    const sb = supabaseNavegador();
    (async () => {
      const { data: l } = await sb.from("lojas").select("id, slug, nome, cor, logo_url, instagram").eq("slug", slug).maybeSingle();
      if (!l) return;
      setLoja(l as Loja);
      const [prod, col, vend] = await Promise.all([
        sb.from("produtos").select("id, nome, preco, destaque, criado_em, estoque, disponibilidade, promocao_pct, promocao_ate, variacoes(preco, ativa), midias(url, tipo, ordem), produtos_colecoes(colecao_id)")
          .eq("loja_id", l.id).eq("ativo", true).is("excluido_em", null),
        sb.from("colecoes").select("id, nome").eq("loja_id", l.id).eq("ativa", true).order("ordem"),
        sb.rpc("mais_vendidos", { p_slug: slug, p_limite: 12 }),
      ]);
      const vendidos = new Map(((vend.data ?? []) as { produto_id: string; vendidos: number }[]).map((v) => [v.produto_id, Number(v.vendidos)]));
      setColecoes((col.data ?? []) as { id: string; nome: string }[]);
      setProdutos(((prod.data ?? []) as unknown as (Produto & { produtos_colecoes: { colecao_id: string }[] })[])
        .filter((p) => p.disponibilidade !== "esgotado")
        .map((p) => {
          const v = precoMinimo(p);
          return {
            id: p.id, nome: p.nome, preco: v == null ? null : comPromocao(v, p), promo: promocaoAtiva(p), destaque: !!p.destaque,
            criado: p.criado_em ?? null, vendidos: vendidos.get(p.id) ?? 0, estoque: p.estoque ?? null,
            fotos: [...p.midias].filter((m) => m.tipo === "foto").sort((a, b) => a.ordem - b.ordem).map((m) => m.url),
            colecoes: (p.produtos_colecoes ?? []).map((c) => c.colecao_id),
          };
        }));
    })();
  }, [slug]);

  if (!loja) return <p className="opacity-60">Carregando...</p>;
  const cor = loja.cor ?? "#6b3fd4";
  return (
    <>
      <AbasLoja slug={slug} nome={loja.nome} cor={cor} />
      <CarregarFontes fontes={FONTES_CATALOGO} />
      <div className="mb-4 rounded-2xl p-4 text-white shadow" style={{ background: `linear-gradient(135deg, ${cor}, #ec4899)` }}>
        <h2 className="text-lg font-bold">📲 Conteúdo pronto para Stories e Reels</h2>
        <p className="text-sm opacity-95">Escolha uma trend, o site puxa os produtos da loja e monta as imagens e o vídeo. É só postar!</p>
      </div>
      {produtos == null ? <p className="opacity-60">Buscando os produtos...</p>
        : <GeradorConteudo loja={{ nome: loja.nome, slug: loja.slug, cor, logo_url: loja.logo_url, instagram: loja.instagram }} produtos={produtos} colecoes={colecoes} site={window.location.origin} />}
    </>
  );
}
