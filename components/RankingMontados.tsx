"use client";
// 🏆 RANKING AO VIVO — os clickers mais montados nos últimos 30 dias
// (conta os pedidos de verdade; precisa do SQL 36. Sem dados, some.)
import { useEffect, useState } from "react";
import { supabaseNavegador } from "@/lib/supabase-navegador";

export default function RankingMontados({ slug, cor }: { slug: string; cor: string }) {
  const [lista, setLista] = useState<{ nome: string; vezes: number }[]>([]);
  useEffect(() => {
    supabaseNavegador().rpc("mais_montados", { p_slug: slug, p_dias: 30 }).then(({ data }: { data: { nome: string; vezes: number }[] | null }) => setLista(data ?? []), () => {});
  }, [slug]);
  if (lista.length < 2) return null;
  const max = Math.max(...lista.map((l) => Number(l.vezes)));
  const medalha = ["🥇", "🥈", "🥉", "4º", "5º"];
  return (
    <section className="rounded-3xl bg-white p-4 text-stone-900 shadow-sm">
      <h2 className="mb-2 font-bold">🏆 Mais montados do mês <span className="ml-1 inline-block h-2 w-2 animate-pulse rounded-full bg-red-500 align-middle" /> <span className="text-xs font-normal opacity-60">ao vivo</span></h2>
      <ol className="space-y-1.5">
        {lista.map((l, i) => (
          <li key={l.nome} className="flex items-center gap-2 text-sm">
            <span className="w-7 text-center">{medalha[i]}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{l.nome}</span>
              <span className="block h-1.5 rounded-full" style={{ width: `${(Number(l.vezes) / max) * 100}%`, background: cor }} />
            </span>
            <span className="text-xs tabular-nums opacity-70">{l.vezes}×</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
