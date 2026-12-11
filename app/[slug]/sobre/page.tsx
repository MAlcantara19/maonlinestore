// =====================================================================
// 💜 SOBRE NÓS E COMO É FEITO (endereço: /vitraforma/sobre)
// Uma página só: a história da loja (Configurações > "Sobre a loja"),
// fotos, o passo a passo de como cada peça é feita, dúvidas comuns e
// alguns produtos em destaque. Tudo editável no painel →
// "📄 Páginas da loja". O endereço antigo /como-e-feito vem para cá.
// =====================================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import type { Produto } from "@/lib/tipos";
import LayoutDaLoja from "@/components/LayoutDaLoja";
import CardDoProduto from "@/components/CardDoProduto";
import { carregarLoja, paginasDaLoja } from "@/lib/paginaLoja";

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: "💜 Sobre nós e como é feito", description: "Conheça a loja e veja como cada peça é feita, camada por camada." };

const COLUNAS_PRODUTO =
  "id, nome, descricao, restricoes, preco, disponibilidade, prazo, destaque, selo, criado_em, categoria_id, ordem, promocao_pct, promocao_ate, giro_360, estoque, previa_cor, personalizacao, tempo_min, variacoes(id, tipo, nome, descricao, tamanho, cor, preco, disponibilidade, prazo, ativa, ordem, estoque), produtos_categorias(categoria_id), midias(id, tipo, url, ordem, cor)";

export default function PaginaSobre({ params }: Props) {
  return <Suspense fallback={<p className="p-8 text-sm opacity-70">Carregando...</p>}><Conteudo params={params} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { loja, menu, cor } = await carregarLoja(slug);
  const [config, textoSobre, destaques] = await Promise.all([
    paginasDaLoja(loja.id),
    supabase.from("lojas").select("sobre").eq("id", loja.id).maybeSingle().then(({ data }: { data: { sobre?: string | null } | null }) => data?.sobre ?? null),
    supabase.from("produtos").select(COLUNAS_PRODUTO).eq("loja_id", loja.id).eq("ativo", true).eq("destaque", true).neq("disponibilidade", "esgotado").order("ordem").limit(4)
      .then(({ data }: { data: unknown }) => (data ?? []) as Produto[]),
  ]);
  const s = config.sobre;

  return (
    <LayoutDaLoja loja={loja} menu={menu}>
      {/* Topo */}
      <section className="mt-2 overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-8" style={{ background: `linear-gradient(135deg, ${cor}, #0f172a)` }}>
        <p className="text-xs font-bold uppercase tracking-[0.3em] opacity-80">{loja.nome}</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{s.titulo}</h1>
        {s.subtitulo && <p className="mt-2 max-w-2xl opacity-90">{s.subtitulo}</p>}
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <a href="#nossa-historia" className="rounded-full bg-white/15 px-3 py-1.5 font-semibold">💜 Nossa história</a>
          {s.etapas.length > 0 && <a href="#como-e-feito" className="rounded-full bg-white/15 px-3 py-1.5 font-semibold">🛠️ Como é feito</a>}
          {s.duvidas.length > 0 && <a href="#duvidas" className="rounded-full bg-white/15 px-3 py-1.5 font-semibold">❓ Dúvidas</a>}
        </div>
      </section>

      {/* Nossa história + fotos */}
      <section id="nossa-historia" className={`mt-5 scroll-mt-24 grid gap-4 ${s.fotos.length ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : ""}`}>
        <div className="rounded-3xl bg-white p-5 text-stone-900 shadow-sm">
          <h2 className="text-xl font-bold">💜 Nossa história</h2>
          {textoSobre
            ? <p className="mt-2 whitespace-pre-line leading-relaxed">{textoSobre}</p>
            : <p className="mt-2 opacity-70">Em breve, a nossa história por aqui 😊</p>}
          {loja.instagram && <p className="mt-3 text-sm opacity-70">📸 Acompanhe os bastidores no Instagram: <b>@{String(loja.instagram).replace(/^@/, "").replace(/.*instagram\.com\//, "").replace(/[/?].*$/, "")}</b></p>}
        </div>
        {s.fotos.length > 0 && (
          <div className={`grid gap-2 ${s.fotos.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
            {s.fotos.slice(0, 4).map((f, i) => (
              <img key={f} src={f} alt="" loading="lazy" className={`w-full rounded-3xl object-cover shadow-sm ${s.fotos.length === 3 && i === 0 ? "col-span-2 aspect-[2/1]" : "aspect-square"}`} />
            ))}
          </div>
        )}
      </section>

      {/* Como é feito: passo a passo */}
      {s.etapas.length > 0 && (
        <section id="como-e-feito" className="mt-8 scroll-mt-24">
          <h2 className="text-2xl font-extrabold" style={{ color: cor }}>🛠️ Como é feito</h2>
          <p className="mt-1 opacity-70">Do arquivo 3D até a sua casa, passo a passo:</p>
          <ol className="relative mt-4 space-y-3 before:absolute before:bottom-6 before:left-6 before:top-6 before:w-0.5 before:bg-current before:opacity-15">
            {s.etapas.map((x, i) => (
              <li key={`${i}-${x.t}`} className="relative flex gap-3">
                <span className="z-[1] flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-sm" style={{ background: "#fff", border: `2px solid ${cor}55` }}>{x.e}</span>
                <div className="flex min-w-0 flex-1 flex-wrap gap-3 rounded-3xl bg-white p-4 text-stone-900 shadow-sm">
                  <div className="min-w-0 flex-1 basis-56">
                    <b className="block"><span className="mr-1 opacity-50">{i + 1}.</span>{x.t}</b>
                    <p className="text-sm opacity-75">{x.d}</p>
                  </div>
                  {x.foto && <img src={x.foto} alt="" loading="lazy" className="h-28 w-28 shrink-0 rounded-2xl object-cover sm:h-32 sm:w-40" />}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Produtos em destaque */}
      {s.mostrarProdutos && destaques.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-extrabold" style={{ color: cor }}>✨ Feitos aqui</h2>
          <p className="mt-1 opacity-70">Algumas peças que saem da nossa impressora:</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {destaques.map((p, i) => <CardDoProduto key={p.id} produto={p} cor={cor} slug={slug} indice={i} />)}
          </div>
        </section>
      )}

      {/* Dúvidas */}
      {s.duvidas.length > 0 && (
        <section id="duvidas" className="mt-8 scroll-mt-24 rounded-3xl bg-white p-5 text-stone-900 shadow-sm">
          <h2 className="text-xl font-bold">❓ Dúvidas comuns</h2>
          {s.duvidas.map((d) => (
            <details key={d.p} className="border-b py-3 last:border-0">
              <summary className="cursor-pointer font-semibold">{d.p}</summary>
              <p className="mt-1 text-sm opacity-75">{d.r}</p>
            </details>
          ))}
        </section>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-2 pb-4">
        <Link href={`/${slug}`} className="rounded-full px-5 py-3 font-semibold text-white" style={{ background: cor }}>🛍️ Ver produtos</Link>
        {config.orcamento.ativo && <Link href={`/${slug}/orcamento`} className="rounded-full border px-5 py-3 font-semibold">📸 Pedir orçamento por foto</Link>}
        <Link href={`/${slug}/duvidas`} className="rounded-full border px-5 py-3 font-semibold">❓ Todas as perguntas frequentes</Link>
      </div>
    </LayoutDaLoja>
  );
}
