// =====================================================================
// 🖐️ MONTE SEU CLICKER (endereço: /vitraforma/clickers)
// Aba própria da loja, com link para divulgar. As opções (peças,
// acessórios, cores, kits e preços) vêm do painel → "Monte seu clicker".
// =====================================================================
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import type { Loja } from "@/lib/tipos";
import { buscarMenuDaLoja } from "@/lib/menu";
import { lerMontador } from "@/lib/montador";
import LayoutDaLoja from "@/components/LayoutDaLoja";
import CarregarFontes from "@/components/CarregarFontes";
import MontadorClicker from "@/components/MontadorClicker";
import RegistrarVisita from "@/components/RegistrarVisita";

type Props = { params: Promise<{ slug: string }> };

const COLUNAS_LOJA = "id, slug, nome, descricao, cor, logo_url, logo_ajuste, logo_zoom, logo_fundo, whatsapp, aviso_pedido, cor_secundaria, cor_fundo, fonte, instagram, fundo_tipo, fundo_url, fundo_opacidade, fundo_animacao, fundo_cor, logo_borda_cor, logo_borda, banner_url, banner_escurecer, razao_social, documento, endereco, email_contato, fretes, frete_cep, cep_origem, desconto_pix, boas_vindas_pct, fidelidade_a_cada, fidelidade_premio_pct, aniversario_pct, indicacao_pct, slides, presente";

async function montadorDa(slug: string) {
  const { data, error } = await supabase.from("lojas").select("montador").eq("slug", slug).maybeSingle();
  return error ? null : lerMontador(data?.montador);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data: loja } = await supabase.from("lojas").select("nome, logo_url").eq("slug", slug).maybeSingle();
  const m = await montadorDa(slug);
  if (!loja || !m) return { title: "Monte seu clicker" };
  const titulo = `🖐️ ${m.titulo} · ${m.marca || loja.nome}`;
  return { title: titulo, description: m.subtitulo, openGraph: { title: titulo, description: m.subtitulo, images: loja.logo_url ? [loja.logo_url] : undefined } };
}

export default function PaginaClickers({ params }: Props) {
  return <Suspense fallback={<p className="p-8 text-sm opacity-70">Carregando o montador...</p>}><Conteudo params={params} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { data: loja } = await supabase.from("lojas").select(COLUNAS_LOJA).eq("slug", slug).eq("ativa", true).maybeSingle<Loja>();
  if (!loja) notFound();
  const [menu, m] = await Promise.all([buscarMenuDaLoja(loja.id), montadorDa(slug)]);
  const cor = loja.cor ?? "#6b3fd4";

  return (
    <LayoutDaLoja loja={loja} menu={menu}>
      <RegistrarVisita slug={slug} />
      <CarregarFontes fontes={["divertida"]} />
      <section className="relative mt-2 overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-8" style={{ background: `linear-gradient(135deg, ${cor}, #ff9fc4 140%)` }}>
        <div aria-hidden className="pointer-events-none absolute -right-2 -top-3 flex select-none gap-1 text-5xl opacity-30 sm:text-7xl">⌨️✨💜</div>
        <p className="text-xs font-bold uppercase tracking-[0.3em] opacity-85">{m?.marca || loja.nome}</p>
        <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl" style={{ fontFamily: "'Baloo 2', 'Comic Sans MS', sans-serif" }}>{m?.titulo ?? "Monte seu clicker"}</h1>
        <p className="mt-1 max-w-xl opacity-95">{m?.subtitulo ?? "Escolha quantas teclas, as cores e o que vai em cada uma. O valor aparece na hora!"}</p>
      </section>
      <div className="mt-4 pb-20 lg:pb-0">
        {m && m.ativo && m.bases.some((b) => b.ativa)
          ? <MontadorClicker m={m} loja={{ slug: loja.slug, nome: loja.nome, cor, whatsapp: loja.whatsapp ?? null }} />
          : <p className="rounded-3xl bg-white p-8 text-center text-stone-700 shadow-sm">🛠️ Estamos preparando as peças. Volte em breve! 💜</p>}
      </div>
    </LayoutDaLoja>
  );
}
