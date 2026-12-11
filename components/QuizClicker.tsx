"use client";
// =====================================================================
// 🧩 QUIZ "Qual clicker combina com você?" — 3 perguntinhas e o site
// escolhe o kit pronto que mais combina (e já monta para a pessoa).
// Funciona com qualquer kit: compara as respostas com o nome/descrição.
// =====================================================================
import { useState } from "react";
import type { KitMontador } from "@/lib/montador";

const PERGUNTAS = [
  { p: "Qual é a sua vibe?", r: [
    { t: "🐾 Fofinha", w: ["fofo", "fofinha", "pata", "coracao", "flor", "laco", "gato", "urso"] },
    { t: "🎮 Gamer / geek", w: ["gamer", "controle", "raio", "estrela", "game", "pixel"] },
    { t: "✍️ Com meu nome", w: ["nome", "letra", "inicial"] },
    { t: "⚽ Esportiva", w: ["bola", "time", "futebol", "esporte"] },
  ] },
  { p: "É para quem?", r: [
    { t: "😎 Pra mim", w: [] },
    { t: "🎁 Presente", w: ["nome", "coracao"] },
    { t: "🧸 Criança", w: ["fofo", "pata", "flor", "estrela"] },
    { t: "🎉 Lembrancinha", w: ["nome", "mini"] },
  ] },
  { p: "Cor do coração?", r: [
    { t: "💗 Rosa / lilás", w: ["rosa", "lilas"] },
    { t: "💜 Roxo / azul", w: ["roxo", "azul"] },
    { t: "🖤 Preto / branco", w: ["preto", "branco"] },
    { t: "🌈 Colorido", w: ["colorido", "arco"] },
  ] },
];
const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function QuizClicker({ kits, cor, aoEscolher }: { kits: KitMontador[]; cor: string; aoEscolher: (id: string) => void }) {
  const [aberto, setAberto] = useState(false);
  const [passo, setPasso] = useState(0);
  const [palavras, setPalavras] = useState<string[]>([]);
  const [resultado, setResultado] = useState<KitMontador | null>(null);
  if (kits.length < 2) return null;

  function responder(w: string[]) {
    const todas = [...palavras, ...w];
    if (passo < PERGUNTAS.length - 1) { setPalavras(todas); setPasso(passo + 1); return; }
    const pontos = (k: KitMontador) => { const t = norm(`${k.nome} ${k.descricao} ${k.baseId} ${k.corBase ?? ""} ${k.teclas.map((x) => `${x.capId} ${x.cor ?? ""}`).join(" ")} ${k.teclas.some((x) => x.legenda) ? "nome letra" : ""}`); return todas.reduce((s, x) => s + (t.includes(x) ? 1 : 0), 0) + (k.doMes ? 0.5 : 0); };
    setResultado([...kits].sort((a, b) => pontos(b) - pontos(a))[0]);
  }
  function reiniciar() { setPasso(0); setPalavras([]); setResultado(null); }

  if (!aberto) return (
    <button type="button" onClick={() => setAberto(true)} className="flex w-full items-center gap-3 rounded-3xl border-2 p-4 text-left" style={{ borderColor: `${cor}55`, background: `${cor}0d` }}>
      <span className="text-4xl">🧩</span>
      <span className="flex-1"><b className="block">Qual clicker combina com você?</b><span className="text-sm opacity-70">Responda 3 perguntinhas e a gente monta pra você</span></span>
      <span className="rounded-full px-3 py-1.5 text-sm font-bold text-white" style={{ background: cor }}>Fazer quiz</span>
    </button>
  );

  return (
    <section className="rounded-3xl border-2 bg-white p-4 text-stone-900" style={{ borderColor: cor }}>
      {resultado ? (
        <div className="text-center">
          <p className="text-4xl">🎉</p>
          <p className="text-sm opacity-70">O seu clicker é...</p>
          <b className="text-2xl" style={{ color: cor }}>{resultado.nome}</b>
          <p className="text-sm opacity-75">{resultado.descricao}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => { aoEscolher(resultado.id); setAberto(false); }} className="rounded-full px-5 py-2.5 font-bold text-white" style={{ background: cor }}>Montar este!</button>
            <button type="button" onClick={reiniciar} className="rounded-full border px-4 py-2.5">Refazer</button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-2 flex items-center justify-between text-xs opacity-60"><span>Pergunta {passo + 1} de {PERGUNTAS.length}</span><button type="button" onClick={() => setAberto(false)}>Fechar ✕</button></div>
          <b className="block text-lg">{PERGUNTAS[passo].p}</b>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {PERGUNTAS[passo].r.map((r) => (
              <button key={r.t} type="button" onClick={() => responder(r.w)} className="rounded-2xl border-2 p-3 font-semibold transition-transform hover:-translate-y-0.5" style={{ borderColor: `${cor}33` }}>{r.t}</button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
