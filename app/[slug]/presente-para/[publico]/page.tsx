// =====================================================================
// 🎁 PRESENTE PARA <PÚBLICO> (ex.: /vitraforma/presente-para/mae)
// Puxa sozinho os produtos que combinam (pelas palavras de lib/presentePara).
// Se achar poucos, completa com os destaques da loja.
// =====================================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import type { Produto } from "@/lib/tipos";
import { normalizar } from "@/lib/busca";
import LayoutDaLoja from "@/components/LayoutDaLoja";
import CardDoProduto from "@/components/CardDoProduto";
import BotaoCompartilhar from "@/components/BotaoCompartilhar";
import { carregarLoja } from "@/lib/paginaLoja";
import { PUBLICOS } from "@/lib/presentePara";

type Props = { params: Promise<{ slug: string; publico: string }> };
const COLUNAS_PRODUTO =
  "id, nome, descricao, restricoes, preco, disponibilidade, prazo, destaque, selo, categoria_id, ordem, promocao_pct, promocao_ate, giro_360, estoque, previa_cor, personalizacao, tempo_min, variacoes(id, tipo, nome, descricao, tamanho, cor, preco, disponibilidade, prazo, ativa, ordem, estoque), produtos_categorias(categoria_id), midias(id, tipo, url, ordem, cor)";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, publico } = await params;
  const p = PUBLICOS.find((x) => x.id === publico);
  const { data: loja } = await supabase.from("lojas").select("nome, logo_url").eq("slug", slug).maybeSingle();
  if (!p || !loja) return { title: "Presentes" };
  const titulo = `${p.emoji} ${p.titulo} · ${loja.nome}`;
  return { title: titulo, description: `${p.frase}. Ideias de presente personalizadas da ${loja.nome}, feitas em impressão 3D. Peça pelo WhatsApp!`, openGraph: { title: titulo, images: loja.logo_url ? [loja.logo_url] : undefined } };
}

export default function PaginaPublico(props: Props) {
  return <Suspense fallback={null}><Conteudo {...props} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug, publico } = await params;
  const p = PUBLICOS.find((x) => x.id === publico);
  if (!p) notFound();
  const { loja, menu, cor } = await carregarLoja(slug);
  const { data } = await supabase.from("produtos").select(COLUNAS_PRODUTO).eq("loja_id", loja.id).eq("ativo", true).order("ordem");
  const todos = (data ?? []) as Produto[];
  const palavras = p.palavras.map(normalizar);
  const pontos = (x: Produto) => { const t = normalizar(`${x.nome} ${x.descricao ?? ""}`); return palavras.reduce((s, w) => s + (t.includes(w) ? (normalizar(x.nome).includes(w) ? 2 : 1) : 0), 0); };
  let produtos = todos.map((x) => ({ x, n: pontos(x) })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n).map((r) => r.x);
  if (produtos.length < 4) produtos = [...produtos, ...todos.filter((x) => x.destaque && !produtos.includes(x))].slice(0, 12);

  return (
    <LayoutDaLoja loja={loja} menu={menu}>
      <Link href={`/${slug}/presente-para`} className="text-sm opacity-70">← Presente para quem?</Link>
      <section className="relative mt-2 overflow-hidden rounded-3xl p-6 text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${cor}, #ec4899)` }}>
        <span className="pointer-events-none absolute -right-2 -top-4 select-none text-[7rem] opacity-25" aria-hidden>{p.emoji}</span>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{p.titulo}</h1>
        <p className="mt-1 opacity-95">{p.frase} · {produtos.length} ideias</p>
        <div className="mt-3 [&_button]:border-white/60 [&_button]:bg-white/15"><BotaoCompartilhar titulo={`${p.emoji} ${p.titulo} · ${loja.nome}`} cor="#ffffff" /></div>
      </section>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
        {produtos.map((x, i) => <CardDoProduto key={x.id} produto={x} cor={cor} slug={slug} indice={i} />)}
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {PUBLICOS.filter((o) => o.id !== p.id).map((o) => <Link key={o.id} href={`/${slug}/presente-para/${o.id}`} className="rounded-full border px-3 py-1.5 text-sm" style={{ borderColor: `${cor}55` }}>{o.emoji} {o.nome}</Link>)}
      </div>
    </LayoutDaLoja>
  );
}
