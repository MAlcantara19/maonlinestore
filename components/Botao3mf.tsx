"use client";
// =====================================================================
// 🧊 BOTÃO "ARQUIVO 3D" — gera o .3mf de um clicker montado pelo cliente
// (usado no pedido do painel). Lê as opções do "Monte seu clicker" da
// loja e monta as peças no próprio navegador.
// =====================================================================
import { useState } from "react";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { codificarMontagem, fichaTecnica, lerMontador, type Escolha } from "@/lib/montador";

export default function Botao3mf({ slug, escolha }: { slug: string; escolha: unknown }) {
  const [estado, setEstado] = useState("");
  const e = escolha as Escolha;
  async function gerar() {
    setEstado("🧊 Gerando...");
    try {
      const { data } = await supabaseNavegador().from("lojas").select("montador").eq("slug", slug).maybeSingle();
      const m = lerMontador((data as { montador?: unknown } | null)?.montador);
      if (!m) throw new Error("o Monte seu clicker não está configurado");
      const { gerar3mf, baixarArquivo } = await import("@/lib/clicker3mf");
      const r = await gerar3mf(m, e, fichaTecnica(m, e));
      baixarArquivo(r.arquivo, r.nome);
      setEstado(`✅ Baixado (${r.pecas} peças)${r.avisos.length ? ` · ${r.avisos.join(" ")}` : ""}`);
    } catch (err) { setEstado(`Não deu: ${err instanceof Error ? err.message : "erro"}`); }
  }
  return (
    <span className="nao-imprimir mt-2 flex flex-wrap items-center gap-2 text-xs">
      <button type="button" onClick={gerar} className="rounded-full border-2 border-dashed px-3 py-1 font-semibold">⬇️ Arquivo 3D (.3mf)</button>
      <a href={`/${slug}/clickers?montagem=${codificarMontagem(e)}`} target="_blank" className="underline opacity-70">🔗 abrir a montagem</a>
      {estado && <span className="opacity-80">{estado}</span>}
    </span>
  );
}
