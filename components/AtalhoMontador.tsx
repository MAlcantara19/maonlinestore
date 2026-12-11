"use client";
// =====================================================================
// 🖐️ ATALHOS PARA O "MONTE SEU CLICKER"
//   jeito="menu"   → item colorido no menu da loja
//   jeito="banner" → faixa chamativa no topo da página inicial da loja
// Só aparece se o montador estiver ligado no painel.
// =====================================================================
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { lerMontador } from "@/lib/montador";

type Info = { titulo: string; subtitulo: string } | null;
const cache = new Map<string, Promise<Info>>();
function buscar(slug: string) {
  if (!cache.has(slug)) {
    cache.set(slug, new Promise((ok) => {
      supabaseNavegador().from("lojas").select("montador").eq("slug", slug).maybeSingle()
        .then(({ data, error }: { data: { montador: unknown } | null; error: unknown }) => {
          // lerMontador: montador antigo (peça + acessórios) já vem com os textos novos (teclas)
          const m = error ? null : lerMontador(data?.montador);
          ok(m?.ativo ? { titulo: m.titulo || "Monte seu clicker", subtitulo: m.subtitulo || "" } : null);
        }, () => ok(null));
    }));
  }
  return cache.get(slug)!;
}

export default function AtalhoMontador({ slug, cor, jeito, aoClicar }: { slug: string; cor: string; jeito: "menu" | "banner"; aoClicar?: () => void }) {
  const [info, setInfo] = useState<Info>(null);
  const caminho = usePathname();
  useEffect(() => { buscar(slug).then(setInfo); }, [slug]);
  if (!info) return null;
  const href = `/${slug}/clickers`;

  if (jeito === "menu") {
    return (
      <Link href={href} onClick={aoClicar} className="clicavel mb-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-white shadow-sm"
        style={{ background: `linear-gradient(90deg, ${cor}, #ff8fbf)` }}>
        🖐️ {info.titulo} <span className="ml-auto rounded-full bg-white/25 px-1.5 text-[10px]">NOVO</span>
      </Link>
    );
  }
  if (caminho !== `/${slug}`) return null; // banner só na página inicial da loja
  return (
    <Link href={href} className="clicavel mt-3 flex items-center gap-3 overflow-hidden rounded-3xl p-4 text-white shadow-md transition-transform hover:-translate-y-0.5"
      style={{ background: `linear-gradient(120deg, ${cor}, #ff8fbf 70%, #ffd45e)` }}>
      <span className="text-4xl drop-shadow">🖐️</span>
      <span className="min-w-0 flex-1">
        <b className="block text-lg leading-tight" style={{ fontFamily: "'Baloo 2', 'Comic Sans MS', sans-serif" }}>{info.titulo}</b>
        <span className="block text-sm opacity-95">{info.subtitulo || "Escolha quantas teclas e as cores!"}</span>
      </span>
      <span className="manter-cor shrink-0 rounded-full px-3 py-1.5 text-sm font-bold" style={{ background: "#fff", color: cor }}>Montar →</span>
    </Link>
  );
}
