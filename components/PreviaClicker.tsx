// =====================================================================
// 👀 PRÉVIA DO CLICKER — desenha a peça como vai ficar:
//   ⌨️ blocos: o corpo (em fileira, coluna, grade, WASD ou setas) com as
//      keycaps encaixadas, cada uma na sua cor, com letra ou símbolo
//   🔤 texto: uma tecla grande com 1 ou 2 linhas
//   🖼️ imagem: a forma do desenho (ou a foto) em cima do corpo
// Mostra também a textura do corpo, o perfil da tecla e a argola do
// chaveiro no lado escolhido. Os símbolos saem numa cor só, como na peça.
// =====================================================================
import { useId } from "react";
import { posicoes, type Lado, type LayoutId, type ModoClicker, type Peso } from "@/lib/montador";

export type TeclaPrevia = { cor: string; legenda?: string; corLegenda?: string | null; tamanho?: number };

function ajustar(hex: string, fator: number) {
  const m = hex.replace("#", "").match(/.{2}/g);
  if (!m || m.length < 3) return hex;
  return `#${m.slice(0, 3).map((c) => {
    const v = parseInt(c, 16);
    const n = fator < 1 ? v * fator : v + (255 - v) * (fator - 1);
    return Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  }).join("")}`;
}
export const escura = (hex: string) => {
  const m = hex.replace("#", "").match(/.{2}/g);
  if (!m) return false;
  const [r, g, b] = m.map((c) => parseInt(c, 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 150;
};
const contraste = (hex: string) => (escura(hex) ? "#ffffff" : "#2b2b2e");
const idCor = (hex: string) => `c${hex.replace(/[^0-9a-f]/gi, "")}`;

const TAM = 64; // tecla
const PASSO = 72; // de uma tecla à outra
const BORDA = 12; // parede do corpo em volta
const PROF = 16; // altura do corpo (aparece embaixo)
const MM = PASSO / 19; // 1 mm em pixels (teclas de teclado: 19 mm)
const PESOS: Record<Peso, number> = { normal: 500, negrito: 750, extra: 900 };

// 🐾 Patinha desenhada (o emoji tem duas): branca, almofadas rosa e contorno
const patinha = (
  <g stroke="#45454a" strokeWidth="5">
    <ellipse cx="87" cy="112" rx="40" ry="33" fill="#fff" />
    {[[42, 72, 17], [68, 44, 18], [106, 44, 18], [132, 72, 17]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill="#fff" />)}
    <g stroke="none" fill="#f6c6d4">
      <ellipse cx="87" cy="114" rx="27" ry="21" />
      {[[42, 72, 10], [68, 44, 11], [106, 44, 11], [132, 72, 10]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} />)}
    </g>
  </g>
);
const desenho = (forma: string | null | undefined) => (forma === "🐾" ? patinha : <text x="87" y="123">{forma ?? "❤️"}</text>);

type Celula = { x: number; y: number; w: number; h: number };
type Props = {
  corBase: string; teclas: TeclaPrevia[];
  modo?: ModoClicker; layout?: LayoutId;
  chaveiro?: boolean; lado?: Lado; deslocamento?: number;
  perfil?: string; textura?: string; fonte?: string; peso?: Peso; tamanhoLetra?: number;
  linhas?: string[]; forma?: string | null; foto?: string | null;
  largura?: number; rotulo?: string;
};

export default function PreviaClicker(p: Props) {
  const { corBase, teclas, modo = "blocos", chaveiro, lado = "esquerda", deslocamento = 0, perfil = "low", textura = "lisa", fonte = "system-ui, 'Segoe UI', Arial, sans-serif", peso = "negrito", tamanhoLetra = 100, largura = 320, rotulo = "Prévia do clicker" } = p;
  const lateral = ajustar(corBase, 0.72);
  const u = useId().replace(/[^a-zA-Z0-9]/g, ""); // ids únicos (várias prévias na mesma página)

  // 1) As células (onde vão as teclas) e o tamanho do corpo
  let celulas: Celula[] = [];
  const linhas = (p.linhas ?? []).filter((l) => l.trim()).slice(0, 3);
  const fsTexto = 30 * (tamanhoLetra / 100);
  if (modo === "texto") {
    const maior = Math.max(4, ...linhas.map((l) => l.length));
    celulas = [{ x: BORDA, y: BORDA, w: Math.max(110, maior * fsTexto * 0.6 + 40), h: Math.max(TAM, 26 + Math.max(1, linhas.length) * fsTexto * 1.15) }];
  } else if (modo === "blocos") {
    celulas = posicoes(p.layout, Math.max(1, teclas.length)).map((q) => ({ x: BORDA + q.x * PASSO, y: BORDA + q.y * PASSO, w: TAM, h: TAM }));
  }
  const tamImg = 150;
  const caixa = modo === "imagem"
    ? { x0: 0, y0: 0, x1: tamImg + 24, y1: tamImg + 24 }
    : { x0: 0, y0: 0, x1: Math.max(...celulas.map((c) => c.x + c.w)) + BORDA, y1: Math.max(...celulas.map((c) => c.y + c.h)) + BORDA };

  // 2) Argola do chaveiro
  const desl = deslocamento * MM;
  const meioX = (caixa.x0 + caixa.x1) / 2 + desl, meioY = (caixa.y0 + caixa.y1) / 2 + desl;
  const argola = !chaveiro ? null
    : lado === "direita" ? { cx: caixa.x1 + 20, cy: meioY, aba: { x: caixa.x1 - 6, y: meioY - 10, w: 24, h: 20 } }
    : lado === "cima" ? { cx: meioX, cy: caixa.y0 - 20, aba: { x: meioX - 10, y: caixa.y0 - 18, w: 20, h: 24 } }
    : lado === "baixo" ? { cx: meioX, cy: caixa.y1 + PROF + 20, aba: { x: meioX - 10, y: caixa.y1 - 6, w: 20, h: 24 + PROF } }
    : { cx: caixa.x0 - 20, cy: meioY, aba: { x: caixa.x0 - 18, y: meioY - 10, w: 24, h: 20 } };
  const minX = Math.min(caixa.x0, argola ? argola.cx - 18 : 0) - 6;
  const minY = Math.min(caixa.y0, argola ? argola.cy - 18 : 0) - 6;
  const maxX = Math.max(caixa.x1, argola ? argola.cx + 18 : 0) + 6;
  const maxY = Math.max(caixa.y1 + PROF, argola ? argola.cy + 18 : 0) + 6;
  const W = maxX - minX, H = maxY - minY;
  const altura = Math.round((largura * H) / W);

  // 3) O formato do corpo (as células com parede em volta, unidas)
  const forma = (dy: number, fill: string, chave: string) => (
    <g key={chave}>
      {celulas.map((c, i) => <rect key={i} x={c.x - BORDA} y={c.y - BORDA + dy} width={c.w + BORDA * 2} height={c.h + BORDA * 2} rx="14" fill={fill} />)}
      {celulas.flatMap((a, i) => celulas.slice(i + 1).filter((b) => (Math.abs(a.x - b.x) === PASSO && a.y === b.y) || (Math.abs(a.y - b.y) === PASSO && a.x === b.x)).map((b, j) => {
        const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
        return a.y === b.y
          ? <rect key={`${i}-${j}`} x={x + TAM / 2} y={y - BORDA + dy} width={PASSO} height={TAM + BORDA * 2} fill={fill} />
          : <rect key={`${i}-${j}`} x={x - BORDA} y={y + TAM / 2 + dy} width={TAM + BORDA * 2} height={PASSO} fill={fill} />;
      }))}
    </g>
  );

  // Cores de letra/símbolo usadas (cada uma vira um "filtro" que pinta o símbolo de uma cor só)
  const coresLegenda = [...new Set(teclas.map((tc) => tc.corLegenda ?? contraste(tc.cor)))];
  const padrao = (
    <pattern id={`${u}t`} width="8" height="8" patternUnits="userSpaceOnUse">
      {textura === "pontos" && <circle cx="4" cy="4" r="1.8" fill="#000" opacity="0.22" />}
      {textura === "ripada" && <rect x="0" y="0" width="3" height="8" fill="#000" opacity="0.18" />}
      {textura === "frisos" && <rect x="0" y="0" width="8" height="3" fill="#000" opacity="0.18" />}
      {textura === "diamante" && <path d="M0 4 L4 0 L8 4 L4 8 Z" fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="1" />}
      {textura === "chevron" && <path d="M0 6 L4 2 L8 6" fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="1.4" />}
    </pattern>
  );

  const tecla = (c: Celula, tc: TeclaPrevia, i: number, textoLinhas?: string[]) => {
    const saia = ajustar(tc.cor, perfil === "standard" ? 0.7 : 0.8);
    const topo = ajustar(tc.cor, 1.06);
    const inset = perfil === "standard" ? 10 : perfil === "thocky" ? 8 : 5;
    const rx = perfil === "thocky" ? 18 : 10;
    const corL = tc.corLegenda ?? contraste(tc.cor);
    const leg = (tc.legenda ?? "").slice(0, 4);
    const fs = (leg.length <= 1 ? 32 : leg.length === 2 ? 23 : leg.length === 3 ? 17 : 13) * (tamanhoLetra / 100) * ((tc.tamanho ?? 100) / 100);
    const topoH = c.h - inset * 2 - 4;
    return (
      <g key={i}>
        <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={rx} fill={saia} />
        <rect x={c.x + inset} y={c.y + inset - 2} width={c.w - inset * 2} height={topoH} rx={rx - 3} fill={topo} />
        <rect x={c.x + inset + 3} y={c.y + inset + 1} width={c.w - inset * 2 - 6} height="5" rx="2.5" fill="#fff" opacity="0.3" />
        {textoLinhas ? textoLinhas.map((l, k) => (
          <text key={k} x={c.x + c.w / 2} y={c.y + inset - 2 + topoH / 2 + (k - (textoLinhas.length - 1) / 2) * fsTexto * 1.1 + fsTexto * 0.36} textAnchor="middle"
            fontFamily={fonte} fontWeight={PESOS[peso]} fontSize={fsTexto} fill={corL}>{l}</text>
        )) : leg && (
          <text x={c.x + c.w / 2} y={c.y + inset - 2 + topoH / 2 + fs * 0.36} textAnchor="middle" fontFamily={fonte} fontWeight={PESOS[peso]} fontSize={fs}
            fill={corL} filter={`url(#${u}${idCor(corL)})`}>{leg}</text>
        )}
      </g>
    );
  };

  return (
    <svg viewBox={`${minX} ${minY} ${W} ${H}`} width={largura} height={altura} role="img" aria-label={rotulo} className="max-w-full drop-shadow-lg" style={{ height: "auto" }}>
      <defs>
        {padrao}
        {coresLegenda.map((c) => (
          <filter key={c} id={`${u}${idCor(c)}`}><feFlood floodColor={c} /><feComposite in2="SourceAlpha" operator="in" /></filter>
        ))}
        <filter id={`${u}c`} x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d" /><feFlood floodColor={corBase} /><feComposite in2="d" operator="in" />
        </filter>
        <filter id={`${u}l`} x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d" /><feFlood floodColor={lateral} /><feComposite in2="d" operator="in" />
        </filter>
        <clipPath id={`${u}f`}><rect x="12" y="12" width={tamImg} height={tamImg} rx="22" /></clipPath>
      </defs>

      {/* Argola do chaveiro */}
      {argola && (
        <g>
          <rect {...{ x: argola.aba.x, y: argola.aba.y, width: argola.aba.w, height: argola.aba.h }} rx="9" fill={ajustar(corBase, 0.88)} />
          <circle cx={argola.cx} cy={argola.cy} r="15" fill="none" stroke="#b9b9be" strokeWidth="5" />
          <circle cx={argola.cx} cy={argola.cy} r="15" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.5" />
        </g>
      )}

      {modo === "imagem" ? (
        p.foto ? (
          <g>
            <rect x="0" y={PROF} width={tamImg + 24} height={tamImg + 24} rx="30" fill={lateral} />
            <rect x="0" y={PROF} width={tamImg + 24} height={tamImg + 24} rx="30" fill={`url(#${u}t)`} />
            <rect x="0" y="0" width={tamImg + 24} height={tamImg + 24} rx="30" fill={corBase} stroke={ajustar(corBase, 0.85)} strokeWidth="2" />
            <image href={p.foto} x="12" y="12" width={tamImg} height={tamImg} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${u}f)`} />
          </g>
        ) : (
          <g fontSize={tamImg * 0.82} textAnchor="middle">
            <g transform={`translate(0 ${PROF})`} filter={`url(#${u}l)`}>{desenho(p.forma)}</g>
            <g filter={`url(#${u}c)`}>{desenho(p.forma)}</g>
            {desenho(p.forma)}
          </g>
        )
      ) : (
        <g>
          {/* Corpo: lateral (com textura) + tampo */}
          {forma(PROF, lateral, "lado")}
          {forma(PROF, `url(#${u}t)`, "lado-textura")}
          {forma(0, corBase, "tampo")}
          {/* buraco de cada tecla */}
          {celulas.map((c, i) => <rect key={`b${i}`} x={c.x - 4} y={c.y - 4} width={c.w + 8} height={c.h + 8} rx="10" fill={ajustar(corBase, 0.62)} />)}
          {modo === "texto"
            ? tecla(celulas[0], teclas[0] ?? { cor: "#f1f1f1" }, 0, linhas.length ? linhas : ["Seu texto"])
            : celulas.map((c, i) => tecla(c, teclas[i] ?? { cor: "#f1f1f1" }, i))}
        </g>
      )}
    </svg>
  );
}
