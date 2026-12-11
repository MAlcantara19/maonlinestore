"use client";
// =====================================================================
// AVALIAR O PEDIDO — aparece no acompanhamento quando o pedido foi
// ENTREGUE. A avaliação chega oculta: a loja confere e publica.
// =====================================================================
import { useState } from "react";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { enviarArquivo } from "@/lib/upload";
import { formatarPreco } from "@/lib/formato";

export default function AvaliarPedido({ codigo, cor, nome, premioPct }: { codigo: string; cor: string; nome?: string | null; premioPct?: number }) {
  const [estrelas, setEstrelas] = useState(5);
  const [texto, setTexto] = useState("");
  const [quem, setQuem] = useState(nome ?? "");
  const [estado, setEstado] = useState<"" | "enviando" | "ok" | "erro">("");
  const [foto, setFoto] = useState<File | null>(null);
  const [premio, setPremio] = useState(0);

  async function enviar() {
    if (texto.trim().length < 3) return;
    setEstado("enviando");
    const sb = supabaseNavegador();
    // 📸 Com foto (atualização 36): ganha cashback. Se a foto ou a função nova
    // não estiverem disponíveis, cai na avaliação simples de antes.
    let url: string | null = null;
    if (foto) { try { url = (await enviarArquivo(foto, "publico/avaliacoes")).url; } catch {} }
    const nova = await sb.rpc("avaliar_pedido_foto", { p_codigo: codigo, p_estrelas: estrelas, p_texto: texto, p_nome: quem || null, p_foto: url });
    if (!nova.error) { const v = Number(nova.data); setPremio(v > 0 ? v : 0); setEstado(v >= 0 ? "ok" : "erro"); return; }
    const { data } = await sb.rpc("avaliar_pedido", { p_codigo: codigo, p_estrelas: estrelas, p_texto: texto, p_nome: quem || null });
    setEstado(data ? "ok" : "erro");
  }

  if (estado === "ok") return (
    <p className="mt-4 rounded-xl bg-green-50 p-4 text-center text-green-800">
      💜 Obrigado pela avaliação! Ela ajuda muito a loja.
      {premio > 0 && <><br /><b>🎁 Você ganhou {formatarPreco(premio)} de cashback</b> — aparece na sacola na sua próxima compra (com o mesmo WhatsApp).</>}
    </p>
  );
  return (
    <section className="mt-4 rounded-2xl border-2 p-4 text-sm" style={{ borderColor: cor }}>
      <b className="text-base">⭐ Como foi sua experiência?</b>
      <div className="mt-2 flex gap-1 text-3xl">
        {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" onClick={() => setEstrelas(n)} aria-label={`${n} estrelas`}>{n <= estrelas ? "⭐" : "☆"}</button>)}
      </div>
      <textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Conta pra gente o que achou do produto 😊" className="mt-2 w-full rounded-lg border bg-white/70 p-2" />
      <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed bg-white/70 p-2">
        <span className="text-2xl">📸</span>
        <span className="flex-1">{foto ? `Foto: ${foto.name}` : premioPct ? <>Mande uma foto da peça e <b>ganhe {premioPct}% de volta</b> em cashback!</> : "Mande uma foto da peça (opcional)"}</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} />
      </label>
      <input value={quem} onChange={(e) => setQuem(e.target.value)} placeholder="Seu nome (como quer aparecer)" className="mt-2 w-full rounded-lg border bg-white/70 p-2" />
      {estado === "erro" && <p className="mt-1 text-red-600">Não deu para enviar (talvez já tenha avaliado).</p>}
      <button type="button" onClick={enviar} disabled={estado === "enviando" || texto.trim().length < 3} className="mt-2 w-full rounded-xl p-3 font-semibold text-white disabled:opacity-50" style={{ background: cor }}>
        {estado === "enviando" ? "Enviando..." : "Enviar avaliação"}
      </button>
    </section>
  );
}
