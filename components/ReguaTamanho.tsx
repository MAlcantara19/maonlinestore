// =====================================================================
// 📏 RÉGUA VISUAL DE TAMANHO — compara a peça com objetos do dia a dia
// (moeda de R$1, cartão, celular, caneta, folha A4) para o cliente ter
// noção real do tamanho. Acha a medida sozinha na descrição/variações:
// "10 cm", "8x5 cm", "Tamanho: 120 mm"... Sem medida → não aparece.
// =====================================================================
import type { Produto } from "@/lib/tipos";

const OBJETOS = [
  { nome: "moeda de R$ 1", emoji: "🪙", cm: 2.7 },
  { nome: "tampinha de garrafa", emoji: "🧴", cm: 3 },
  { nome: "cartão de banco", emoji: "💳", cm: 8.6 },
  { nome: "celular", emoji: "📱", cm: 15 },
  { nome: "caneta", emoji: "🖊️", cm: 14 },
  { nome: "folha A4", emoji: "📄", cm: 29.7 },
  { nome: "régua escolar", emoji: "📏", cm: 30 },
];

export function acharMedidaCm(texto: string): number | null {
  const t = texto.toLowerCase().replace(/,/g, ".");
  const m = t.match(/(\d+(?:\.\d+)?)\s*(?:x\s*(\d+(?:\.\d+)?)\s*)?(?:x\s*(\d+(?:\.\d+)?)\s*)?(cm|mm|centímetros|centimetros)\b/);
  if (!m) return null;
  const nums = [m[1], m[2], m[3]].filter(Boolean).map(Number);
  let maior = Math.max(...nums);
  if (m[4] === "mm") maior /= 10;
  return maior > 0.5 && maior < 200 ? Math.round(maior * 10) / 10 : null;
}

export default function ReguaTamanho({ produto, cor }: { produto: Produto; cor: string }) {
  const fontes = [...(produto.variacoes ?? []).map((v) => v.tamanho ?? ""), produto.descricao ?? ""];
  let cm: number | null = null;
  for (const f of fontes) { cm = acharMedidaCm(f); if (cm) break; }
  if (!cm) return null;
  const perto = [...OBJETOS].sort((a, b) => Math.abs(a.cm - cm!) - Math.abs(b.cm - cm!)).slice(0, 2).sort((a, b) => a.cm - b.cm);
  const maior = Math.max(cm, ...perto.map((o) => o.cm));
  const barra = (v: number) => `${Math.max(6, (v / maior) * 100)}%`;
  return (
    <section className="mt-4 rounded-2xl border bg-white/80 p-3 text-sm text-stone-900" style={{ borderColor: `${cor}33` }}>
      <b>📏 Tamanho real: ~{String(cm).replace(".", ",")} cm</b>
      <div className="mt-2 space-y-1.5">
        <Linha rotulo="Esta peça" emoji="⭐" largura={barra(cm)} cor={cor} valor={cm} />
        {perto.map((o) => <Linha key={o.nome} rotulo={o.nome} emoji={o.emoji} largura={barra(o.cm)} cor="#a8a29e" valor={o.cm} />)}
      </div>
      <p className="mt-1 text-xs opacity-60">Comparação aproximada pela maior medida.</p>
    </section>
  );
}

function Linha({ rotulo, emoji, largura, cor, valor }: { rotulo: string; emoji: string; largura: string; cor: string; valor: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-28 shrink-0 truncate text-xs">{emoji} {rotulo}</span>
      <div className="h-3 flex-1 rounded-full bg-stone-100"><div className="h-3 rounded-full" style={{ width: largura, background: cor }} /></div>
      <span className="w-12 shrink-0 text-right text-xs tabular-nums">{String(valor).replace(".", ",")} cm</span>
    </div>
  );
}
