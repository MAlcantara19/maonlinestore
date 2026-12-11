// =====================================================================
// 👀 PRÉVIA DO CLICKER — desenha a base na cor escolhida, com as letras
// e os acessórios por cima (bolinha na cor do acessório + o símbolo).
// Se a base tiver foto cadastrada, a foto aparece no lugar do desenho.
// =====================================================================
import type { FormaBase } from "@/lib/montador";

function escurecer(hex: string) {
  const m = hex.replace("#", "").match(/.{2}/g);
  if (!m) return hex;
  return `#${m.map((c) => Math.round(parseInt(c, 16) * 0.72).toString(16).padStart(2, "0")).join("")}`;
}

function Forma({ forma, cor }: { forma: FormaBase; cor: string }) {
  const p = { fill: cor, stroke: escurecer(cor), strokeWidth: 4 };
  switch (forma) {
    case "quadrado": return <rect x="32" y="40" width="136" height="136" rx="30" {...p} />;
    case "coracao": return <path d="M100 178 C 18 122, 22 48, 70 48 C 88 48, 100 60, 100 74 C 100 60, 112 48, 130 48 C 178 48, 182 122, 100 178 Z" {...p} />;
    case "pata": return (
      <g {...p}>
        <ellipse cx="100" cy="132" rx="56" ry="44" />
        <circle cx="48" cy="82" r="19" /><circle cx="80" cy="56" r="20" /><circle cx="120" cy="56" r="20" /><circle cx="152" cy="82" r="19" />
      </g>
    );
    case "controle": return (
      <g>
        <path d="M45 70 h110 a38 38 0 0 1 36 50 l-12 38 a20 20 0 0 1 -34 6 l-18 -22 h-54 l-18 22 a20 20 0 0 1 -34 -6 l-12 -38 a38 38 0 0 1 36 -50 z" {...p} />
        <path d="M58 98 h10 v-10 h10 v10 h10 v10 h-10 v10 h-10 v-10 h-10 z" fill="#ffffff99" />
        <circle cx="138" cy="94" r="6" fill="#ffffff99" /><circle cx="152" cy="108" r="6" fill="#ffffff99" />
      </g>
    );
    case "estrela": return <polygon points="100,28 121,78 176,82 134,118 147,172 100,143 53,172 66,118 24,82 79,78" strokeLinejoin="round" {...p} />;
    case "nuvem": return <path d="M52 150 a32 32 0 0 1 4 -64 a42 42 0 0 1 80 -10 a34 34 0 0 1 16 74 z" {...p} />;
    default: return <circle cx="100" cy="108" r="74" {...p} />;
  }
}

// Onde os acessórios "grudam" na peça (em volta do centro)
const VAGAS = [[100, 46], [148, 70], [160, 124], [136, 164], [64, 164], [40, 124], [52, 70], [100, 176], [100, 108], [76, 116], [124, 116], [100, 86]];

export default function PreviaClicker({ forma, cor, foto, letras, corLetras, simbolos, complementos, chaveiro, tamanho = 220 }: {
  forma: FormaBase; cor: string; foto?: string | null; letras?: string; corLetras?: string;
  simbolos: { emoji: string; cor: string | null }[]; complementos: string[]; chaveiro?: boolean; tamanho?: number;
}) {
  const texto = (letras ?? "").trim().toUpperCase().slice(0, 10);
  const fonte = texto.length <= 3 ? 44 : texto.length <= 5 ? 34 : texto.length <= 7 ? 26 : 21;
  const temLetras = !!texto;
  // Com letras no meio, os símbolos ficam só em volta
  const vagas = temLetras ? VAGAS.slice(0, 8) : VAGAS;
  return (
    <svg viewBox="0 0 200 200" width={tamanho} height={tamanho} role="img" aria-label="Prévia da montagem" className="drop-shadow-lg">
      {(chaveiro || complementos.length > 0) && <circle cx="100" cy="14" r="11" fill="none" stroke="#a8a29e" strokeWidth="5" />}
      {foto ? (
        <>
          <defs><clipPath id="recorte-base"><circle cx="100" cy="108" r="78" /></clipPath></defs>
          <circle cx="100" cy="108" r="80" fill={cor} />
          <image href={foto} x="22" y="30" width="156" height="156" clipPath="url(#recorte-base)" preserveAspectRatio="xMidYMid slice" />
        </>
      ) : <Forma forma={forma} cor={cor} />}
      {/* brilho, para parecer plástico */}
      <ellipse cx="74" cy="70" rx="22" ry="10" fill="#ffffff" opacity="0.35" transform="rotate(-25 74 70)" />
      {temLetras && (
        <text x="100" y={112 + fonte * 0.35} textAnchor="middle" fontFamily="'Baloo 2', 'Comic Sans MS', sans-serif" fontWeight="800" fontSize={fonte}
          fill={corLetras ?? "#ffffff"} stroke={escurecer(corLetras ?? "#ffffff")} strokeWidth="1.2">{texto}</text>
      )}
      {simbolos.slice(0, vagas.length).map((s, i) => (
        <g key={i} transform={`translate(${vagas[i][0]} ${vagas[i][1]})`}>
          {s.cor && <circle r="15" fill={s.cor} stroke="#ffffff" strokeWidth="2.5" />}
          <text textAnchor="middle" y="7" fontSize="19">{s.emoji}</text>
        </g>
      ))}
      {complementos.slice(0, 2).map((c, i) => <text key={i} x={i ? 126 : 74} y="22" textAnchor="middle" fontSize="16">{c}</text>)}
    </svg>
  );
}
