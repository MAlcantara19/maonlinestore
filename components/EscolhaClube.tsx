"use client";
// 🎟️ Escolha da peça do mês do clube + adesão pelo WhatsApp
import { useState } from "react";
import { linkWhatsApp } from "@/lib/whatsapp";
import { formatarPreco } from "@/lib/formato";

type Item = { id: string; nome: string; foto: string | null };
export default function EscolhaClube({ produtos, whatsapp, nomeClube, preco, cor, ativo, mes }: { produtos: Item[]; whatsapp: string; nomeClube: string; preco: number; cor: string; ativo: boolean; mes: string }) {
  const [escolha, setEscolha] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const item = produtos.find((p) => p.id === escolha);
  const texto = ativo
    ? `Olá! Quero assinar o *${nomeClube}* (${formatarPreco(preco)}/mês) 🎟️${nome ? `\nNome: ${nome}` : ""}${item ? `\nMinha peça de ${mes}: *${item.nome}*` : ""}`
    : `Olá! Quero entrar na *lista de espera* do ${nomeClube} 🎟️${nome ? `\nNome: ${nome}` : ""}${item ? `\nGostei de: ${item.nome}` : ""}`;
  return (
    <>
      {produtos.length === 0 ? <p className="mt-2 opacity-70">Os lançamentos do mês aparecem aqui em breve.</p> : (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {produtos.map((p) => (
            <button key={p.id} type="button" onClick={() => setEscolha(p.id)} className="overflow-hidden rounded-2xl border-2 bg-white text-left text-stone-900 shadow-sm transition-transform hover:-translate-y-0.5" style={{ borderColor: escolha === p.id ? cor : "transparent" }}>
              {p.foto ? <img src={p.foto} alt={p.nome} className="aspect-square w-full object-cover" /> : <div className="flex aspect-square items-center justify-center bg-stone-100 text-4xl">🎁</div>}
              <span className="block p-2 text-sm font-semibold">{escolha === p.id ? "✅ " : ""}{p.nome}</span>
            </button>
          ))}
        </div>
      )}
      <div className="sticky bottom-3 mt-5 flex flex-col gap-2 rounded-3xl bg-white p-3 text-stone-900 shadow-lg sm:flex-row">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" className="flex-1 rounded-xl border px-3 py-2.5" />
        <a href={linkWhatsApp(whatsapp, texto)} target="_blank" rel="noreferrer" className="rounded-xl bg-[#25D366] px-5 py-3 text-center font-bold text-white">
          {ativo ? (item ? `Assinar e escolher "${item.nome}"` : "Quero assinar") : "Entrar na lista de espera"}
        </a>
      </div>
    </>
  );
}
