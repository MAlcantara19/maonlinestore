// =====================================================================
// 👀 PRÉVIA DO CLICKER — desenha a base (a "carreirinha", como um
// pedacinho de teclado) na cor escolhida, com as KEYCAPS encaixadas,
// cada uma na sua cor e com a letra/desenho. Com argola se for chaveiro.
// Se a base tiver foto cadastrada, ela aparece pequena ao lado.
// =====================================================================

export type TeclaPrevia = { cor: string; legenda?: string };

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

const TAM = 64; // tamanho de cada tecla
const VAO = 8; // espaço entre teclas
const BORDA = 14; // borda da base em volta das teclas

export default function PreviaClicker({ corBase, teclas, chaveiro, largura = 320, rotulo = "Prévia do clicker" }: {
  corBase: string; teclas: TeclaPrevia[]; chaveiro?: boolean; largura?: number; rotulo?: string;
}) {
  const n = Math.max(1, teclas.length);
  const argola = chaveiro ? 46 : 0;
  const larguraBase = BORDA * 2 + n * TAM + (n - 1) * VAO;
  const alturaBase = BORDA * 2 + TAM;
  const W = larguraBase + argola + 8;
  const H = alturaBase + 22; // espaço para a sombra/altura da base
  const x0 = argola + 4;
  const y0 = 6;
  const altura = Math.round((largura * H) / W);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={largura} height={altura} role="img" aria-label={rotulo} className="max-w-full drop-shadow-lg" style={{ height: "auto" }}>
      {/* Argola do chaveiro */}
      {chaveiro && (
        <g>
          <rect x={x0 - 14} y={y0 + alturaBase / 2 - 9} width="22" height="18" rx="9" fill={ajustar(corBase, 0.85)} />
          <circle cx={x0 - 26} cy={y0 + alturaBase / 2} r="18" fill="none" stroke="#b9b9be" strokeWidth="5" />
          <circle cx={x0 - 26} cy={y0 + alturaBase / 2} r="18" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.5" />
        </g>
      )}
      {/* Base: lateral (altura) + tampo */}
      <rect x={x0} y={y0 + 10} width={larguraBase} height={alturaBase} rx="16" fill={ajustar(corBase, 0.7)} />
      <rect x={x0} y={y0} width={larguraBase} height={alturaBase} rx="16" fill={corBase} stroke={ajustar(corBase, 0.8)} strokeWidth="2" />
      {/* "Buraco" onde as teclas encaixam */}
      <rect x={x0 + BORDA - 5} y={y0 + BORDA - 5} width={larguraBase - (BORDA - 5) * 2} height={TAM + 10} rx="10" fill={ajustar(corBase, 0.62)} />
      {teclas.map((tc, i) => {
        const x = x0 + BORDA + i * (TAM + VAO);
        const y = y0 + BORDA;
        const lateral = ajustar(tc.cor, 0.78);
        const topo = ajustar(tc.cor, 1.08);
        const legenda = (tc.legenda ?? "").slice(0, 4);
        const fonte = legenda.length <= 1 ? 26 : legenda.length === 2 ? 20 : legenda.length === 3 ? 15 : 12;
        return (
          <g key={i}>
            {/* saia da tecla (mais escura) e o topo côncavo (mais claro) */}
            <rect x={x} y={y} width={TAM} height={TAM} rx="9" fill={lateral} />
            <rect x={x + 8} y={y + 5} width={TAM - 16} height={TAM - 18} rx="7" fill={topo} />
            <rect x={x + 11} y={y + 8} width={TAM - 22} height="6" rx="3" fill="#ffffff" opacity="0.28" />
            {legenda && (
              <text x={x + TAM / 2} y={y + 5 + (TAM - 18) / 2 + fonte * 0.36} textAnchor="middle" fontFamily="system-ui, 'Segoe UI', Arial, sans-serif" fontWeight="800"
                fontSize={fonte} fill={escura(tc.cor) ? "#ffffff" : "#2b2b2e"}>{legenda}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
