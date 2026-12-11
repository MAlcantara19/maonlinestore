// =====================================================================
// 🔗 LINKS DA BIO (endereço: /vitraforma/links)
// Página tipo "Linktree" para colocar na bio do Instagram: loja, monte
// seu clicker, presentes, catálogo, WhatsApp e Instagram — tudo num toque.
// =====================================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import { linkWhatsApp } from "@/lib/whatsapp";
import { escurecer } from "@/lib/catalogo";
import { paginasDaLoja } from "@/lib/paginaLoja";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await supabase.from("lojas").select("nome, descricao, logo_url").eq("slug", slug).maybeSingle();
  if (!data) return { title: "Links" };
  return { title: `${data.nome} · links`, description: data.descricao ?? undefined, openGraph: { images: data.logo_url ? [data.logo_url] : undefined } };
}

export default function PaginaLinks({ params }: Props) {
  return <Suspense fallback={null}><Conteudo params={params} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { data: loja } = await supabase.from("lojas").select("id, slug, nome, descricao, cor, logo_url, whatsapp, instagram").eq("slug", slug).eq("ativa", true).maybeSingle();
  if (!loja) notFound();
  const extra = await supabase.from("lojas").select("montador").eq("id", loja.id).maybeSingle();
  const montador = !extra.error && (extra.data?.montador as { ativo?: boolean; titulo?: string } | null)?.ativo ? (extra.data!.montador as { titulo?: string }) : null;
  const paginas = await paginasDaLoja(loja.id);
  const pl = paginas.links;
  const cor = loja.cor ?? "#6b3fd4";
  const insta = String(loja.instagram ?? "").replace(/^@/, "").replace(/.*instagram\.com\//, "").replace(/[/?].*$/, "");

  const links: { href: string; rotulo: string; destaque?: boolean; externo?: boolean }[] = [
    { href: `/${slug}`, rotulo: "🛍️ Ver a loja completa", destaque: true },
    ...(montador ? [{ href: `/${slug}/clickers`, rotulo: `🖐️ ${montador.titulo || "Monte seu clicker"}`, destaque: true }] : []),
    ...pl.extras.filter((x) => x.rotulo.trim() && x.url.trim()).map((x) => ({ href: x.url.trim(), rotulo: x.rotulo.trim(), destaque: true, externo: /^https?:/i.test(x.url.trim()) })),
    { href: `/${slug}/presentes?ate=50`, rotulo: "🎁 Presentes até R$ 50" },
    ...(pl.mostrarPresentes && paginas.presentePara.ativo ? [{ href: `/${slug}/presente-para`, rotulo: "💝 Presente para quem? (mãe, pai, gamer...)" }] : []),
    ...(pl.mostrarOrcamento && paginas.orcamento.ativo ? [{ href: `/${slug}/orcamento`, rotulo: "📸 Orçamento por foto ou arquivo 3D" }] : []),
    ...(pl.mostrarIndique && paginas.indique.ativo ? [{ href: `/${slug}/indique`, rotulo: "🤝 Indique e ganhe cashback" }] : []),
    { href: `/${slug}/sobre`, rotulo: "💜 Sobre nós e como é feito" },
    { href: `/${slug}/favoritos`, rotulo: "❤️ Minha lista de desejos" },
    ...(loja.whatsapp ? [{ href: linkWhatsApp(loja.whatsapp, `Olá! Vim pelo Instagram 💜`), rotulo: "📲 Falar no WhatsApp", externo: true }] : []),
    ...(insta ? [{ href: `https://instagram.com/${insta}`, rotulo: `📸 @${insta}`, externo: true }] : []),
  ];

  return (
    <main className="min-h-screen px-4 py-10 text-white" style={{ background: `linear-gradient(160deg, ${cor}, ${escurecer(cor, 0.5)})` }}>
      <div className="mx-auto max-w-md text-center">
        {loja.logo_url && <img src={loja.logo_url} alt="" className="mx-auto h-24 w-24 rounded-full border-4 border-white bg-white object-cover shadow-lg" />}
        <h1 className="mt-3 text-2xl font-extrabold">{loja.nome}</h1>
        {loja.descricao && <p className="mt-1 text-sm opacity-90">{loja.descricao}</p>}
        {pl.texto && <p className="mx-auto mt-3 max-w-sm rounded-2xl bg-white/15 px-4 py-2 text-sm font-semibold">{pl.texto}</p>}
        <div className="mt-6 space-y-3">
          {links.map((l) => {
            const classe = `block rounded-2xl px-5 py-4 font-bold shadow-md transition-transform hover:-translate-y-0.5 ${l.destaque ? "bg-white" : "border-2 border-white/70 bg-white/10 text-white"}`;
            const estilo = l.destaque ? { color: cor } : undefined;
            return l.externo
              ? <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={classe} style={estilo}>{l.rotulo}</a>
              : <Link key={l.href} href={l.href} className={classe} style={estilo}>{l.rotulo}</Link>;
          })}
        </div>
        <p className="mt-10 text-xs opacity-70">MA Online Store</p>
      </div>
    </main>
  );
}
