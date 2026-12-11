// =====================================================================
// 🎟️ CLUBE / ASSINATURA MENSAL (endereço: /vitraforma/clube)
// Todo mês o assinante escolhe 1 peça entre os LANÇAMENTOS DO MÊS
// (produtos cadastrados nos últimos 35 dias, ou uma coleção escolhida
// no painel). A adesão é combinada pelo WhatsApp (sem cobrança automática).
// Liga/desliga e textos: painel → Configurações → Clube.
// =====================================================================
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import type { Produto } from "@/lib/tipos";
import LayoutDaLoja from "@/components/LayoutDaLoja";
import EscolhaClube from "@/components/EscolhaClube";
import { carregarLoja, extrasDaLoja, CLUBE_PADRAO } from "@/lib/paginaLoja";
import { formatarPreco } from "@/lib/formato";

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: "🎟️ Clube de assinatura", description: "Todo mês uma peça nova escolhida por você." };

export default function PaginaClube({ params }: Props) {
  return <Suspense fallback={null}><Conteudo params={params} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { loja, menu, cor } = await carregarLoja(slug);
  const extras = await extrasDaLoja(loja.id);
  const clube = { ...CLUBE_PADRAO, ...(extras?.clube ?? {}) };
  const mes = new Date().toLocaleDateString("pt-BR", { month: "long", timeZone: "America/Sao_Paulo" });

  let produtos: Produto[] = [];
  if (clube.colecaoId) {
    const { data } = await supabase.from("produtos").select("id, nome, preco, midias(id, tipo, url, ordem, cor), produtos_colecoes!inner(colecao_id)").eq("loja_id", loja.id).eq("ativo", true).eq("produtos_colecoes.colecao_id", clube.colecaoId).limit(12);
    produtos = (data ?? []) as unknown as Produto[];
  }
  if (!produtos.length) {
    const desde = new Date(Date.now() - 35 * 86400000).toISOString();
    const { data } = await supabase.from("produtos").select("id, nome, preco, criado_em, midias(id, tipo, url, ordem, cor)").eq("loja_id", loja.id).eq("ativo", true).gte("criado_em", desde).order("criado_em", { ascending: false }).limit(12);
    produtos = (data ?? []) as Produto[];
  }
  if (!produtos.length) {
    const { data } = await supabase.from("produtos").select("id, nome, preco, midias(id, tipo, url, ordem, cor)").eq("loja_id", loja.id).eq("ativo", true).eq("destaque", true).limit(8);
    produtos = (data ?? []) as Produto[];
  }

  return (
    <LayoutDaLoja loja={loja} menu={menu}>
      <section className="relative mt-2 overflow-hidden rounded-3xl p-6 text-white shadow-lg" style={{ background: `linear-gradient(135deg, #0f172a, ${cor})` }}>
        <span className="pointer-events-none absolute -right-3 -top-6 select-none text-[8rem] opacity-20" aria-hidden>🎟️</span>
        {!clube.ativo && <span className="mb-2 inline-block rounded-full bg-amber-300 px-3 py-1 text-xs font-bold text-amber-900">EM BREVE · lista de espera</span>}
        <h1 className="text-3xl font-extrabold sm:text-4xl">{clube.nome}</h1>
        <p className="mt-1 max-w-xl opacity-95">{clube.descricao}</p>
        <p className="mt-3 text-4xl font-black">{formatarPreco(clube.preco)}<span className="text-base font-semibold opacity-80">/mês</span></p>
        <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">{clube.beneficios.filter(Boolean).map((b) => <li key={b}>✅ {b}</li>)}</ul>
      </section>
      <h2 className="mt-6 text-xl font-bold">Escolha a sua peça de {mes}</h2>
      <EscolhaClube produtos={produtos.map((p) => ({ id: p.id, nome: p.nome, foto: p.midias?.find((m) => m.tipo === "foto")?.url ?? null }))}
        whatsapp={loja.whatsapp ?? ""} nomeClube={clube.nome} preco={clube.preco} cor={cor} ativo={clube.ativo} mes={mes} />
    </LayoutDaLoja>
  );
}
