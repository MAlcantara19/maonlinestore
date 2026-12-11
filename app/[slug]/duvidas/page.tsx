// =====================================================================
// ❓ PERGUNTAS FREQUENTES (endereço: /vitraforma/duvidas)
// No topo, as regras da loja em cartõezinhos: produção, urgência (com a
// taxa), entrega, frete, retirada e pagamento. Embaixo, as perguntas
// separadas por assunto. Tudo editável no painel → "📄 Páginas da loja".
// =====================================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import LayoutDaLoja from "@/components/LayoutDaLoja";
import { carregarLoja, paginasDaLoja } from "@/lib/paginaLoja";
import { duvidasDasPoliticas, textoTaxaUrgencia } from "@/lib/paginas";
import { linkWhatsApp } from "@/lib/whatsapp";

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: "❓ Perguntas frequentes", description: "Prazos, urgência, frete, retirada, pagamento e personalização: as dúvidas mais comuns." };

export default function PaginaDuvidas({ params }: Props) {
  return <Suspense fallback={<p className="p-8 text-sm opacity-70">Carregando...</p>}><Conteudo params={params} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { loja, menu, cor } = await carregarLoja(slug);
  const config = await paginasDaLoja(loja.id);
  const pol = config.politicas;
  const todas = [...duvidasDasPoliticas(pol), ...config.faq.duvidas.filter((d) => d.p.trim())];
  const grupos = [...new Set(todas.map((d) => d.grupo || "Outras dúvidas"))];
  const cartoes = [
    { e: "⏳", t: "Produção", d: pol.producao },
    pol.urgencia.ativo && { e: "⚡", t: "Pedido urgente", d: `${pol.urgencia.texto}${textoTaxaUrgencia(pol.urgencia) ? `\nTaxa: ${textoTaxaUrgencia(pol.urgencia)}, só se der para encaixar.` : ""}` },
    { e: "🚚", t: "Entrega", d: pol.entrega },
    { e: "📦", t: "Frete", d: pol.frete },
    { e: "🏠", t: "Retirada", d: pol.retirada },
    { e: "💳", t: "Pagamento", d: pol.pagamento },
  ].filter((c): c is { e: string; t: string; d: string } => !!c && !!c.d.trim());

  return (
    <LayoutDaLoja loja={loja} menu={menu}>
      <section className="mt-2 overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-8" style={{ background: `linear-gradient(135deg, ${cor}, #0f172a)` }}>
        <p className="text-xs font-bold uppercase tracking-[0.3em] opacity-80">{loja.nome}</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{config.faq.titulo || "❓ Perguntas frequentes"}</h1>
        <p className="mt-2 max-w-2xl opacity-90">Prazos, urgência, frete, retirada e pagamento: tudo explicadinho antes de você pedir.</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {grupos.map((g) => <a key={g} href={`#${encodeURIComponent(g)}`} className="rounded-full bg-white/15 px-3 py-1.5 font-semibold">{g}</a>)}
        </div>
      </section>

      {cartoes.length > 0 && (
        <section id="prazos" className="mt-5 grid scroll-mt-24 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cartoes.map((c) => (
            <div key={c.t} className="rounded-3xl bg-white p-4 text-stone-900 shadow-sm">
              <b className="flex items-center gap-2 text-lg"><span className="text-2xl">{c.e}</span>{c.t}</b>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed opacity-80">{c.d}</p>
            </div>
          ))}
        </section>
      )}

      {grupos.map((g) => (
        <section key={g} id={encodeURIComponent(g)} className="mt-5 scroll-mt-24 rounded-3xl bg-white p-5 text-stone-900 shadow-sm">
          <h2 className="text-xl font-bold">{g}</h2>
          {todas.filter((d) => (d.grupo || "Outras dúvidas") === g).map((d) => (
            <details key={d.p} className="border-b py-3 last:border-0">
              <summary className="cursor-pointer font-semibold">{d.p}</summary>
              <p className="mt-1 whitespace-pre-line text-sm opacity-75">{d.r}</p>
            </details>
          ))}
        </section>
      ))}

      <div className="mt-6 flex flex-wrap justify-center gap-2 pb-4">
        {loja.whatsapp && (
          <a href={linkWhatsApp(loja.whatsapp, `Oi! Tenho uma dúvida sobre a ${loja.nome} 😊`)} target="_blank" className="rounded-full bg-[#25D366] px-5 py-3 font-semibold text-white">💬 Não achou? Pergunte no WhatsApp</a>
        )}
        <Link href={`/${slug}`} className="rounded-full px-5 py-3 font-semibold text-white" style={{ background: cor }}>🛍️ Ver produtos</Link>
      </div>
    </LayoutDaLoja>
  );
}
