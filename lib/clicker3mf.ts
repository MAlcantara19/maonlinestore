// =====================================================================
// 🧊 ARQUIVO 3D DO CLICKER (.3mf) — gerado no próprio navegador
// Pega a montagem do cliente e cria as peças prontas para o fatiador
// (Bambu Studio, OrcaSlicer, PrusaSlicer), já deitadas para imprimir:
//   • Corpo (casca): tampo com o furo de cada switch virado para a mesa,
//     paredes, textura (ripada/pontinhos) e a aba da argola
//   • Tampa do fundo: encaixa por baixo do corpo (com uma borda guia)
//   • Keycaps: uma por tecla, de cabeça para baixo, com a letra/símbolo
//     EMBUTIDA nas primeiras camadas (peça separada = outra cor no AMS)
//   • Clicker por imagem: a tecla no formato do desenho, com as cores do
//     desenho trocadas pelas cores de filamento da loja (até 4)
// Como funciona: cada camada é desenhada numa "folha" de 0,1 mm por ponto,
// o contorno vira polígono e o polígono vira sólido (sobe em altura).
// Low profile = switch Kailh Choc · Tradicional/Arredondada = switch MX.
// ⚠️ Primeira versão: imprima um de teste e ajuste a FOLGA no painel.
// =====================================================================
import earcut from "earcut";
import {
  capDeLetra, fonteDe, legendaDaTecla, limparLegenda, perfilDe, posicoes, texturaDe,
  type Escolha, type Montador, type Peso, type Tecla,
} from "@/lib/montador";

const R = 10; // pontos por mm (0,1 mm de precisão)

// 📏 Medidas (mm). Mexa aqui se precisar.
const MED = {
  passo: 19, // de uma tecla à outra
  tecla: 18, // tamanho da keycap
  raio: 4, // arredondado do corpo
  margem: 2.5, // corpo além da tecla
  parede: 2,
  inlay: 0.6, // profundidade da letra embutida (3 camadas de 0,2)
  tampa: 1.2, aba: 1.5, // tampa do fundo + borda guia
  argola: { r: 5, furo: 2.2, alt: 4, dist: 3.4 },
  choc: { furo: 13.8, placa: 1.3, vao: 5.5, capa: 2.6, raio: 1.6, perna: { l: 1.2, c: 3, dist: 5.7, alt: 3 } },
  mx: { furo: 14, placa: 1.5, vao: 8.5, capa: 7.5, topo: 1.5, saia: 1.1, raio: 2, haste: { d: 5.6, cruz: 4.1, fenda: 1.3, alt: 4 } },
};
const PESOS: Record<Peso, number> = { normal: 500, negrito: 750, extra: 900 };

// ---------------------------------------------------------------------
// 🗺️ Folha de desenho (máscara de pontos)
// ---------------------------------------------------------------------
type Folha = { w: number; h: number; ox: number; oy: number; d: Uint8Array };

function novaFolha(x0: number, y0: number, x1: number, y1: number): Folha {
  const w = Math.ceil((x1 - x0) * R) + 2, h = Math.ceil((y1 - y0) * R) + 2;
  return { w, h, ox: x0, oy: y0, d: new Uint8Array(w * h) };
}
const igual = (f: Folha): Folha => ({ ...f, d: new Uint8Array(f.w * f.h) });
const copia = (f: Folha): Folha => ({ ...f, d: f.d.slice() });

// Desenha com o "pincel" do navegador (canvas) e devolve os pontos cheios
function desenhar(f: Folha, pintar: (c: CanvasRenderingContext2D, px: (mm: number) => number, py: (mm: number) => number) => void, limiar = 128): Folha {
  const cv = document.createElement("canvas");
  cv.width = f.w; cv.height = f.h;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = "#000"; c.strokeStyle = "#000";
  pintar(c, (mm) => (mm - f.ox) * R, (mm) => (mm - f.oy) * R);
  const img = c.getImageData(0, 0, f.w, f.h).data;
  const out = igual(f);
  for (let i = 0; i < out.d.length; i++) out.d[i] = img[i * 4 + 3] >= limiar ? 1 : 0;
  return out;
}
// Mesmo desenho, mas devolve as cores (para o clicker por imagem)
function desenharCores(f: Folha, pintar: (c: CanvasRenderingContext2D, px: (mm: number) => number, py: (mm: number) => number) => void) {
  const cv = document.createElement("canvas");
  cv.width = f.w; cv.height = f.h;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  pintar(c, (mm) => (mm - f.ox) * R, (mm) => (mm - f.oy) * R);
  return c.getImageData(0, 0, f.w, f.h).data;
}

const juntar = (a: Folha, b: Folha) => { const o = copia(a); for (let i = 0; i < o.d.length; i++) o.d[i] = a.d[i] | b.d[i]; return o; };
const tirar = (a: Folha, b: Folha) => { const o = copia(a); for (let i = 0; i < o.d.length; i++) o.d[i] = a.d[i] & (1 - b.d[i]); return o; };
const cruzar = (a: Folha, b: Folha) => { const o = copia(a); for (let i = 0; i < o.d.length; i++) o.d[i] = a.d[i] & b.d[i]; return o; };
const vazia = (a: Folha) => !a.d.some((v) => v);

// Distância (ao quadrado, em pontos) de cada ponto até o ponto mais perto com valor "alvo"
function distancia2(f: Folha, alvo: 0 | 1): Float64Array {
  const { w, h } = f, INF = 1e12;
  const g = new Float64Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = f.d[i] === alvo ? 0 : INF;
  const n = Math.max(w, h);
  const fa = new Float64Array(n), da = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const passar = (len: number) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) {
      let s = (fa[q] + q * q - (fa[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (fa[q] + q * q - (fa[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; da[q] = (q - v[k]) * (q - v[k]) + fa[v[k]]; }
  };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) fa[y] = g[y * w + x]; passar(h); for (let y = 0; y < h; y++) g[y * w + x] = da[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) fa[x] = g[y * w + x]; passar(w); for (let x = 0; x < w; x++) g[y * w + x] = da[x]; }
  return g;
}
// Engorda / emagrece o desenho (mm)
function engordar(f: Folha, mm: number): Folha {
  if (mm <= 0) return mm < 0 ? emagrecer(f, -mm) : copia(f);
  const d = distancia2(f, 1), r2 = (mm * R) ** 2, o = igual(f);
  for (let i = 0; i < d.length; i++) o.d[i] = d[i] <= r2 ? 1 : 0;
  return o;
}
function emagrecer(f: Folha, mm: number): Folha {
  if (mm <= 0) return engordar(f, -mm);
  const d = distancia2(f, 0), r2 = (mm * R) ** 2, o = igual(f);
  for (let i = 0; i < d.length; i++) o.d[i] = d[i] > r2 ? 1 : 0;
  return o;
}
// Tira sujeirinhas menores que "mm"
const limpar = (f: Folha, mm: number) => engordar(emagrecer(f, mm), mm);

function caixaDe(f: Folha) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.d[y * f.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0: f.ox + x0 / R, y0: f.oy + y0 / R, x1: f.ox + (x1 + 1) / R, y1: f.oy + (y1 + 1) / R };
}
// Só o pedaço que encosta no ponto (tira partes soltas)
function pedacoDe(f: Folha, p: { x: number; y: number }): Folha {
  const o = igual(f);
  const x0 = Math.floor((p.x - f.ox) * R), y0 = Math.floor((p.y - f.oy) * R);
  if (!f.d[y0 * f.w + x0]) return copia(f);
  const pilha = [y0 * f.w + x0];
  o.d[pilha[0]] = 1;
  while (pilha.length) {
    const i = pilha.pop()!, x = i % f.w;
    for (const j of [x > 0 ? i - 1 : -1, x < f.w - 1 ? i + 1 : -1, i - f.w, i + f.w]) if (j >= 0 && j < f.d.length && f.d[j] && !o.d[j]) { o.d[j] = 1; pilha.push(j); }
  }
  return o;
}
// Tapa os buracos de dentro (o que não encosta na borda da folha)
function taparBuracos(f: Folha): Folha {
  const fora = new Uint8Array(f.d.length);
  const pilha: number[] = [];
  for (let x = 0; x < f.w; x++) pilha.push(x, (f.h - 1) * f.w + x);
  for (let y = 0; y < f.h; y++) pilha.push(y * f.w, y * f.w + f.w - 1);
  while (pilha.length) {
    const i = pilha.pop()!;
    if (i < 0 || i >= f.d.length || fora[i] || f.d[i]) continue;
    fora[i] = 1;
    const x = i % f.w;
    if (x > 0) pilha.push(i - 1);
    if (x < f.w - 1) pilha.push(i + 1);
    pilha.push(i - f.w, i + f.w);
  }
  const o = igual(f);
  for (let i = 0; i < o.d.length; i++) o.d[i] = fora[i] ? 0 : 1;
  return o;
}
// O ponto "mais de dentro" do desenho (onde cabe o switch)
function pontoMaisDentro(f: Folha) {
  const d = distancia2(f, 0);
  let melhor = 0, i0 = 0;
  for (let i = 0; i < d.length; i++) if (d[i] > melhor) { melhor = d[i]; i0 = i; }
  return { x: f.ox + ((i0 % f.w) + 0.5) / R, y: f.oy + (Math.floor(i0 / f.w) + 0.5) / R };
}

// ---------------------------------------------------------------------
// ✏️ Contorno → polígonos (x, y em mm; y para cima)
// ---------------------------------------------------------------------
type Pt = [number, number];
type Poligono = { fora: Pt[]; furos: Pt[][] };

function contornos(f: Folha): Pt[][] {
  const { w, h, d } = f;
  const cheio = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[y * w + x] === 1;
  // arestas na borda, com o lado cheio à direita (na tela)
  const ax: number[] = [], ay: number[] = [], bx: number[] = [], by: number[] = [];
  const saem = new Map<number, number[]>();
  const add = (x0: number, y0: number, x1: number, y1: number) => {
    const k = y0 * (w + 1) + x0, i = ax.length;
    ax.push(x0); ay.push(y0); bx.push(x1); by.push(y1);
    const l = saem.get(k); if (l) l.push(i); else saem.set(k, [i]);
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    if (!cheio(x, y - 1)) add(x, y, x + 1, y);
    if (!cheio(x + 1, y)) add(x + 1, y, x + 1, y + 1);
    if (!cheio(x, y + 1)) add(x + 1, y + 1, x, y + 1);
    if (!cheio(x - 1, y)) add(x, y + 1, x, y);
  }
  const usada = new Uint8Array(ax.length);
  const laços: Pt[][] = [];
  for (let i0 = 0; i0 < ax.length; i0++) {
    if (usada[i0] || (saem.get(ay[i0] * (w + 1) + ax[i0])?.length ?? 0) > 1) continue;
    const meio: Pt[] = [];
    let i = i0;
    while (true) {
      usada[i] = 1;
      meio.push([(ax[i] + bx[i]) / 2, (ay[i] + by[i]) / 2]);
      const k = by[i] * (w + 1) + bx[i];
      const opc = (saem.get(k) ?? []).filter((j) => !usada[j]);
      if (!opc.length) break;
      let prox = opc[0];
      if (opc.length > 1) { // encruzilhada: vira à direita (separa pontos que só se tocam na quina)
        const dx = bx[i] - ax[i], dy = by[i] - ay[i];
        prox = opc.find((j) => bx[j] - ax[j] === -dy && by[j] - ay[j] === dx) ?? opc[0];
      }
      i = prox;
    }
    if (meio.length >= 3) laços.push(simplificar(meio, 0.45));
  }
  // pontos → mm (y para cima), com o lado cheio à ESQUERDA (contorno de fora no sentido anti-horário)
  return laços.filter((l) => l.length >= 3).map((l) => l.map(([x, y]) => [f.ox + x / R, -(f.oy + y / R)] as Pt).reverse());
}

// Tira pontos desnecessários (Douglas-Peucker num laço fechado)
function simplificar(p: Pt[], eps: number): Pt[] {
  if (p.length < 8) return p;
  let longe = 0, il = 0;
  for (let i = 1; i < p.length; i++) { const d = (p[i][0] - p[0][0]) ** 2 + (p[i][1] - p[0][1]) ** 2; if (d > longe) { longe = d; il = i; } }
  const dp = (a: Pt[]): Pt[] => {
    if (a.length < 3) return a;
    const [x0, y0] = a[0], [x1, y1] = a[a.length - 1];
    const L = Math.hypot(x1 - x0, y1 - y0) || 1e-9;
    let mx = 0, im = 0;
    for (let i = 1; i < a.length - 1; i++) { const dd = Math.abs((x1 - x0) * (y0 - a[i][1]) - (x0 - a[i][0]) * (y1 - y0)) / L; if (dd > mx) { mx = dd; im = i; } }
    if (mx <= eps) return [a[0], a[a.length - 1]];
    const e = dp(a.slice(0, im + 1)), d2 = dp(a.slice(im));
    return [...e.slice(0, -1), ...d2];
  };
  const a = dp(p.slice(0, il + 1)), b = dp([...p.slice(il), p[0]]);
  return [...a.slice(0, -1), ...b.slice(0, -1)];
}

const area = (l: Pt[]) => { let s = 0; for (let i = 0; i < l.length; i++) { const [x0, y0] = l[i], [x1, y1] = l[(i + 1) % l.length]; s += x0 * y1 - x1 * y0; } return s / 2; };
function dentro(p: Pt, l: Pt[]) {
  let ok = false;
  for (let i = 0, j = l.length - 1; i < l.length; j = i++) {
    const [xi, yi] = l[i], [xj, yj] = l[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) ok = !ok;
  }
  return ok;
}
function poligonos(f: Folha): Poligono[] {
  const ls = contornos(f);
  const fora = ls.filter((l) => area(l) > 0).map((l) => ({ fora: l, furos: [] as Pt[][], a: area(l) }));
  ls.filter((l) => area(l) < 0).forEach((furo) => {
    const dono = fora.filter((o) => dentro(furo[0], o.fora)).sort((a, b) => a.a - b.a)[0];
    if (dono) dono.furos.push(furo);
  });
  return fora.filter((o) => o.a > 0.04).map(({ fora: l, furos }) => ({ fora: l, furos: furos.filter((h) => Math.abs(area(h)) > 0.02) }));
}

// ---------------------------------------------------------------------
// 🧱 Polígono → sólido (malha de triângulos)
// ---------------------------------------------------------------------
export type Malha = { v: number[]; t: number[] };
const novaMalha = (): Malha => ({ v: [], t: [] });

function subir(m: Malha, f: Folha, z0: number, z1: number) {
  if (z1 - z0 < 0.01) return;
  for (const p of poligonos(f)) {
    const laços = [p.fora, ...p.furos];
    const plano: number[] = [], furos: number[] = [];
    laços.forEach((l, k) => { if (k) furos.push(plano.length / 2); l.forEach(([x, y]) => plano.push(x, y)); });
    const n = plano.length / 2, base = m.v.length / 3;
    for (let i = 0; i < n; i++) m.v.push(plano[i * 2], plano[i * 2 + 1], z0);
    for (let i = 0; i < n; i++) m.v.push(plano[i * 2], plano[i * 2 + 1], z1);
    const tri = earcut(plano, furos.length ? furos : undefined);
    for (let i = 0; i < tri.length; i += 3) {
      const a = tri[i];
      let [b, c] = [tri[i + 1], tri[i + 2]];
      const s = (plano[b * 2] - plano[a * 2]) * (plano[c * 2 + 1] - plano[a * 2 + 1]) - (plano[c * 2] - plano[a * 2]) * (plano[b * 2 + 1] - plano[a * 2 + 1]);
      if (s < 0) [b, c] = [c, b];
      m.t.push(base + n + a, base + n + b, base + n + c); // em cima
      m.t.push(base + a, base + c, base + b); // embaixo
    }
    let ini = 0;
    laços.forEach((l) => {
      for (let i = 0; i < l.length; i++) {
        const a = base + ini + i, b = base + ini + ((i + 1) % l.length);
        m.t.push(a, b, b + n, a, b + n, a + n); // parede (por fora: o lado direito do caminho)
      }
      ini += l.length;
    });
  }
}
// Vira de cabeça para baixo (gira 180° no eixo X) e apoia na mesa
function virar(m: Malha, alturaTotal: number) {
  for (let i = 0; i < m.v.length; i += 3) { m.v[i + 1] = -m.v[i + 1]; m.v[i + 2] = alturaTotal - m.v[i + 2]; }
}
function limites(ms: Malha[]) {
  const l = { x0: Infinity, y0: Infinity, z0: Infinity, x1: -Infinity, y1: -Infinity, z1: -Infinity };
  ms.forEach((m) => { for (let i = 0; i < m.v.length; i += 3) { l.x0 = Math.min(l.x0, m.v[i]); l.x1 = Math.max(l.x1, m.v[i]); l.y0 = Math.min(l.y0, m.v[i + 1]); l.y1 = Math.max(l.y1, m.v[i + 1]); l.z0 = Math.min(l.z0, m.v[i + 2]); l.z1 = Math.max(l.z1, m.v[i + 2]); } });
  return l;
}

// ---------------------------------------------------------------------
// 🎨 Peças
// ---------------------------------------------------------------------
type Parte = { nome: string; cor: string; corNome: string; malha: Malha };
type Peca = { nome: string; partes: Parte[] };
type Cor = { nome: string; hex: string };

function retangulo(c: CanvasRenderingContext2D, px: (n: number) => number, py: (n: number) => number, cx: number, cy: number, w: number, h: number, r = 0) {
  c.beginPath();
  c.roundRect(px(cx - w / 2), py(cy - h / 2), w * R, h * R, r * R);
  c.fill();
}

// Letra / símbolo centralizado (em mm), cortado para caber no topo
function desenharLegenda(f: Folha, texto: string, cx: number, cy: number, tamMm: number, fonte: string, peso: number, linhas?: string[]) {
  return desenhar(f, (c, px, py) => {
    c.font = `${peso} ${tamMm * R}px ${fonte}`;
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    const ls = linhas ?? [texto];
    const alt = tamMm * 1.12;
    ls.forEach((l, k) => {
      const mt = c.measureText(l);
      const larg = mt.actualBoundingBoxLeft + mt.actualBoundingBoxRight;
      const cima = mt.actualBoundingBoxAscent, baixo = mt.actualBoundingBoxDescent;
      const cyL = cy + (k - (ls.length - 1) / 2) * alt;
      c.fillText(l, px(cx) - larg / 2 + mt.actualBoundingBoxLeft, py(cyL) + (cima - baixo) / 2);
    });
  });
}

// Tamanho da letra igual ao da prévia (64 px de tecla = 18 mm)
const tamLegenda = (leg: string, pctLetra: number, pctTecla: number) => {
  const n = [...leg].length;
  return ((n <= 1 ? 32 : n === 2 ? 23 : n === 3 ? 17 : 13) * MED.tecla) / 64 * (pctLetra / 100) * (pctTecla / 100);
};

// Keycap (montada: em pé, topo em cima) → devolvida já de cabeça para baixo
function keycap(o: {
  nome: string; w: number; h: number; perfil: "choc" | "mx"; redonda: boolean; folga: number;
  cor: Cor; legenda?: { folha: Folha; cor: Cor } | null; extras?: { folha: Folha; cor: Cor }[]; forma?: Folha;
}): Peca {
  const marg = 3;
  const f0 = o.forma ? o.forma : novaFolha(-o.w / 2 - marg, -o.h / 2 - marg, o.w / 2 + marg, o.h / 2 + marg);
  const capa = o.forma ?? desenhar(f0, (c, px, py) => retangulo(c, px, py, 0, 0, o.w, o.h, o.redonda ? 4 : o.perfil === "choc" ? MED.choc.raio : MED.mx.raio));
  const desenhos = [...(o.legenda ? [o.legenda] : []), ...(o.extras ?? [])].map((d) => ({ ...d, folha: cruzar(d.folha, emagrecer(capa, 0.8)) })).filter((d) => !vazia(d.folha));
  let topoSemDesenho = capa;
  desenhos.forEach((d) => { topoSemDesenho = tirar(topoSemDesenho, d.folha); });
  const corpo = novaMalha();
  const partes: Parte[] = [];
  let alt: number;
  if (o.perfil === "choc") {
    const C = MED.choc; alt = C.capa;
    subir(corpo, capa, 0, alt - MED.inlay);
    subir(corpo, topoSemDesenho, alt - MED.inlay, alt);
    // pernas do Choc
    const meio = o.forma ? pontoMaisDentro(capa) : { x: 0, y: 0 };
    const pernas = desenhar(f0, (c, px, py) => {
      [-1, 1].forEach((s) => retangulo(c, px, py, meio.x + (s * C.perna.dist) / 2, meio.y, C.perna.l - o.folga / 2, C.perna.c - o.folga / 2));
    });
    subir(corpo, pernas, -C.perna.alt, 0);
  } else {
    const M = MED.mx; alt = M.capa;
    const oco = emagrecer(capa, M.saia);
    subir(corpo, tirar(capa, oco), 0, alt - M.topo);
    subir(corpo, capa, alt - M.topo, alt - MED.inlay);
    subir(corpo, topoSemDesenho, alt - MED.inlay, alt);
    // haste em cruz do MX
    const meio = o.forma ? pontoMaisDentro(capa) : { x: 0, y: 0 };
    const haste = desenhar(f0, (c, px, py) => {
      c.beginPath(); c.arc(px(meio.x), py(meio.y), (M.haste.d / 2) * R, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = "destination-out";
      retangulo(c, px, py, meio.x, meio.y, M.haste.cruz + o.folga, M.haste.fenda + o.folga);
      retangulo(c, px, py, meio.x, meio.y, M.haste.fenda + o.folga, M.haste.cruz + o.folga);
    });
    subir(corpo, cruzar(haste, oco), alt - M.topo - M.haste.alt, alt - M.topo);
  }
  virar(corpo, alt);
  partes.push({ nome: `${o.nome} (${o.cor.nome})`, cor: o.cor.hex, corNome: o.cor.nome, malha: corpo });
  desenhos.forEach((d, i) => {
    const mm = novaMalha();
    subir(mm, d.folha, alt - MED.inlay, alt);
    virar(mm, alt);
    partes.push({ nome: `${o.nome} · desenho ${i + 1} (${d.cor.nome})`, cor: d.cor.hex, corNome: d.cor.nome, malha: mm });
  });
  return { nome: o.nome, partes };
}

// Corpo (casca) + tampa do fundo
function corpoETampa(o: {
  contorno: Folha; base: Folha | null; switches: { x: number; y: number }[]; perfil: "choc" | "mx"; folga: number;
  textura: string; chaveiro: boolean; lado: string; desl: number; cor: Cor;
}): Peca[] {
  const S = o.perfil === "choc" ? MED.choc : MED.mx;
  const H = S.placa + S.vao;
  const f = o.contorno;
  const cavidade0 = o.base ? engordar(o.base, MED.raio - MED.parede) : emagrecer(f, MED.parede);
  // garante espaço para o corpo do switch embaixo da placa
  const caixaSw = desenhar(f, (c, px, py) => o.switches.forEach((s) => retangulo(c, px, py, s.x, s.y, 15, 15)));
  const cavidade = juntar(cavidade0, cruzar(caixaSw, emagrecer(f, 1.2)));
  const furos = desenhar(f, (c, px, py) => o.switches.forEach((s) => retangulo(c, px, py, s.x, s.y, S.furo + o.folga, S.furo + o.folga)));

  // 🔑 aba da argola
  let aba = igual(f), furoArgola = igual(f);
  if (o.chaveiro) {
    const cx0 = caixaDe(f);
    const A = MED.argola;
    const meioX = (cx0.x0 + cx0.x1) / 2 + o.desl, meioY = (cx0.y0 + cx0.y1) / 2 + o.desl;
    const p = o.lado === "direita" ? { x: cx0.x1 + A.dist, y: meioY, dx: -1, dy: 0 }
      : o.lado === "cima" ? { x: meioX, y: cx0.y0 - A.dist, dx: 0, dy: 1 }
      : o.lado === "baixo" ? { x: meioX, y: cx0.y1 + A.dist, dx: 0, dy: -1 }
      : { x: cx0.x0 - A.dist, y: meioY, dx: 1, dy: 0 };
    aba = desenhar(f, (c, px, py) => {
      c.beginPath(); c.arc(px(p.x), py(p.y), A.r * R, 0, Math.PI * 2); c.fill();
      const L = A.dist + Math.max(cx0.x1 - cx0.x0, cx0.y1 - cx0.y0) / 2; // a ponte vai até o meio (formatos irregulares)
      retangulo(c, px, py, p.x + (p.dx * L) / 2, p.y + (p.dy * L) / 2, p.dx ? L : A.r * 2, p.dy ? L : A.r * 2);
    });
    furoArgola = desenhar(f, (c, px, py) => { c.beginPath(); c.arc(px(p.x), py(p.y), A.furo * R, 0, Math.PI * 2); c.fill(); });
  }

  // 🌾 textura de fora (vira ranhuras rasas na parede)
  const fases = [igual(f), igual(f)];
  if (o.textura === "ripada" || o.textura === "pontos") {
    const df = distancia2(f, 0); // distância até fora
    const passo = o.textura === "ripada" ? 1.6 : 2;
    for (let y = 1; y < f.h - 1; y++) for (let x = 1; x < f.w - 1; x++) {
      const i = y * f.w + x;
      if (!f.d[i] || df[i] > (0.55 * R) ** 2) continue;
      // de que lado está a borda: usa a direção em que a distância cresce
      const gx = Math.abs(df[i + 1] - df[i - 1]), gy = Math.abs(df[i + f.w] - df[i - f.w]);
      const ao = gx > gy ? (f.oy + y / R) : (f.ox + x / R);
      fases[(Math.floor(ao / passo) % 2 + 2) % 2].d[i] = 1;
    }
  }
  const ranhuras = (fase: number) => fases[fase];
  const casca = novaMalha();
  const paredes = tirar(f, cavidade);
  const zAba = H - MED.argola.alt;
  const comAba = tirar(juntar(paredes, tirar(aba, furoArgola)), cavidade);
  if (o.textura === "pontos") {
    // faixas alternadas = "pontinhos" (quadradinhos rebaixados)
    const faixa = 1.6;
    for (let z = 0, k = 0; z < zAba - 0.01; z += faixa, k++) subir(casca, tirar(paredes, ranhuras(k % 2)), z, Math.min(zAba, z + faixa));
    for (let z = zAba, k = 0; z < H - S.placa - 0.01; z += faixa, k++) subir(casca, tirar(comAba, ranhuras(k % 2)), z, Math.min(H - S.placa, z + faixa));
  } else {
    const rr = ranhuras(0);
    subir(casca, tirar(paredes, rr), 0, zAba);
    subir(casca, tirar(comAba, rr), zAba, H - S.placa);
  }
  subir(casca, tirar(tirar(juntar(f, aba), furos), furoArgola), H - S.placa, H);
  virar(casca, H);

  const tampa = novaMalha();
  subir(tampa, f, 0, MED.tampa);
  subir(tampa, tirar(emagrecer(cavidade, o.folga), emagrecer(cavidade, o.folga + 1.2)), MED.tampa, MED.tampa + MED.aba);
  return [
    { nome: "Corpo", partes: [{ nome: `Corpo (${o.cor.nome})`, cor: o.cor.hex, corNome: o.cor.nome, malha: casca }] },
    { nome: "Tampa do fundo", partes: [{ nome: `Tampa do fundo (${o.cor.nome})`, cor: o.cor.hex, corNome: o.cor.nome, malha: tampa }] },
  ];
}

// Troca as cores do desenho pelas cores de filamento mais parecidas (até "max")
function lab(r: number, g: number, b: number): [number, number, number] {
  const lin = (c: number) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const [R1, G1, B1] = [lin(r), lin(g), lin(b)];
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((R1 * 0.4124 + G1 * 0.3576 + B1 * 0.1805) / 0.95047), y = f(R1 * 0.2126 + G1 * 0.7152 + B1 * 0.0722), z = f((R1 * 0.0193 + G1 * 0.1192 + B1 * 0.9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function separarCores(rgba: Uint8ClampedArray, forma: Folha, paleta: Cor[], max: number) {
  const labs = paleta.map((c) => { const h = c.hex.replace("#", ""); return lab(...([0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as [number, number, number])); });
  const qual = new Int16Array(forma.d.length).fill(-1);
  const conta = new Array(paleta.length).fill(0);
  for (let i = 0; i < forma.d.length; i++) {
    if (!forma.d[i] || rgba[i * 4 + 3] < 128) continue;
    const [L, A, B] = lab(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]);
    let melhor = 0, dist = Infinity;
    labs.forEach(([l2, a2, b2], k) => { const dd = (L - l2) ** 2 + (A - a2) ** 2 + (B - b2) ** 2; if (dd < dist) { dist = dd; melhor = k; } });
    qual[i] = melhor; conta[melhor]++;
  }
  const escolhidas = conta.map((n, k) => ({ n, k })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, max).map((x) => x.k);
  return escolhidas.map((k) => {
    const f = igual(forma);
    for (let i = 0; i < f.d.length; i++) if (qual[i] === k) f.d[i] = 1;
    return { cor: paleta[k], folha: f };
  });
}

// ---------------------------------------------------------------------
// 🖐️ Montagem → peças
// ---------------------------------------------------------------------
async function carregarImagem(url: string) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = url;
  await img.decode();
  return img;
}

function pecasDoClicker(m: Montador, e: Escolha, teclas: Tecla[], fonte: string, imagem: HTMLImageElement | null, ehFoto: boolean): Peca[] {
  const base = m.bases.find((b) => b.id === e.baseId)!;
  const perfilId = perfilDe(m, e)?.id ?? "low";
  const perfil: "choc" | "mx" = perfilId === "low" ? "choc" : "mx";
  const folga = Math.max(0, Math.min(0.6, m.folga3d ?? 0.15));
  const cor = (id: string | null | undefined, padrao = "#f1f1f1"): Cor => {
    const c = m.cores.find((x) => x.id === id);
    return c ? { nome: c.nome, hex: c.hex } : { nome: "Branco", hex: padrao };
  };
  const contraste = (hex: string): Cor => {
    const [r, g, b] = [0, 2, 4].map((k) => parseInt(hex.replace("#", "").slice(k, k + 2), 16));
    return 0.299 * r + 0.587 * g + 0.114 * b < 150 ? cor(m.cores.find((c) => /branc/i.test(c.nome))?.id, "#ffffff") : cor(m.cores.find((c) => /pret/i.test(c.nome))?.id, "#2b2b2e");
  };
  const peso = PESOS[e.peso ?? "negrito"];
  const pctLetra = e.tamanhoLetra ?? 100;
  const corBase = cor(e.corBase);
  const comum = { perfil, folga, textura: texturaDe(m, e)?.id ?? "lisa", chaveiro: base.chaveiro, lado: e.lado ?? "esquerda", desl: e.deslocamento ?? 0, cor: corBase };
  const pecas: Peca[] = [];

  if (base.modo === "imagem") {
    const tam = 42; // maior lado do desenho (mm)
    const emoji = m.formas.find((x) => x.id === e.forma)?.emoji ?? e.forma ?? "❤️";
    const f = novaFolha(-tam / 2 - 14, -tam / 2 - 14, tam / 2 + 14, tam / 2 + 14);
    const pintar = (c: CanvasRenderingContext2D, px: (n: number) => number, py: (n: number) => number) => {
      if (imagem) {
        const k = Math.min((tam * R) / imagem.width, (tam * R) / imagem.height);
        c.drawImage(imagem, px(0) - (imagem.width * k) / 2, py(0) - (imagem.height * k) / 2, imagem.width * k, imagem.height * k);
      } else if (emoji === "🐾") {
        const s = tam / 150; // mesma patinha da prévia (175 px)
        const P = (x: number, y: number) => [px((x - 87) * s), py((y - 92) * s)] as const;
        c.lineWidth = 5 * s * R; c.strokeStyle = "#45454a"; c.fillStyle = "#ffffff";
        const bola = (x: number, y: number, rx: number, ry: number) => { c.beginPath(); c.ellipse(...P(x, y), rx * s * R, ry * s * R, 0, 0, Math.PI * 2); c.fill(); c.stroke(); };
        bola(87, 112, 40, 33); [[42, 72, 17], [68, 44, 18], [106, 44, 18], [132, 72, 17]].forEach(([x, y, r]) => bola(x, y, r, r));
        c.fillStyle = "#f6c6d4";
        const almofada = (x: number, y: number, rx: number, ry: number) => { c.beginPath(); c.ellipse(...P(x, y), rx * s * R, ry * s * R, 0, 0, Math.PI * 2); c.fill(); };
        almofada(87, 114, 27, 21); [[42, 72, 10], [68, 44, 11], [106, 44, 11], [132, 72, 10]].forEach(([x, y, r]) => almofada(x, y, r, r));
      } else {
        c.font = `${tam * R}px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif`;
        const mt = c.measureText(emoji);
        c.fillText(emoji, px(0) - (mt.actualBoundingBoxLeft + mt.actualBoundingBoxRight) / 2 + mt.actualBoundingBoxLeft, py(0) + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2);
      }
    };
    const rgba = desenharCores(f, pintar);
    let silh = igual(f);
    if (imagem) {
      // foto: o fundo é a cor dos cantos (ou o transparente, se a imagem tiver)
      const fundo = [0, 1, 2].map((k) => rgba[k]);
      const transparente = rgba[3] < 128;
      for (let i = 0; i < silh.d.length; i++) {
        const dd = Math.abs(rgba[i * 4] - fundo[0]) + Math.abs(rgba[i * 4 + 1] - fundo[1]) + Math.abs(rgba[i * 4 + 2] - fundo[2]);
        silh.d[i] = rgba[i * 4 + 3] > 128 && (transparente || dd > 60) ? 1 : 0;
      }
      silh = limpar(emagrecer(engordar(silh, 1), 1), 0.6); // fecha buraquinhos e tira sujeira
    } else for (let i = 0; i < silh.d.length; i++) silh.d[i] = rgba[i * 4 + 3] >= 128 ? 1 : 0;
    // tecla = desenho com as partes próximas unidas (ex.: dedinhos da patinha) e sem pedaços soltos
    const unida = emagrecer(engordar(silh, 2.5), 2.3);
    const sw = pontoMaisDentro(unida);
    const capa = taparBuracos(pedacoDe(unida, sw));
    const contorno = engordar(capa, 3);
    pecas.push(...corpoETampa({ ...comum, contorno, base: null, switches: [sw] }));
    const ativas = m.cores.filter((c) => c.ativa).map((c) => ({ nome: c.nome, hex: c.hex }));
    if (ehFoto || !ativas.length) {
      pecas.push(keycap({ nome: "Tecla da imagem", w: 0, h: 0, perfil, redonda: false, folga, cor: cor(teclas[0]?.cor ?? "branco"), forma: capa }));
    } else {
      const partes = separarCores(rgba, capa, ativas, 4).map((p) => ({ ...p, folha: limpar(p.folha, 0.25) }));
      const [principal, ...resto] = partes;
      pecas.push(keycap({ nome: "Tecla da imagem", w: 0, h: 0, perfil, redonda: false, folga, cor: principal?.cor ?? corBase, forma: capa, extras: resto }));
    }
    return pecas;
  }

  // ⌨️ blocos e 🔤 texto: células (onde vai cada tecla)
  type Cel = { x: number; y: number; w: number; h: number };
  let cels: Cel[];
  let linhas: string[] = [];
  let tamTexto = 0;
  if (base.modo === "texto") {
    linhas = (e.linhas ?? []).map((l) => l.trim()).filter(Boolean).slice(0, 3);
    if (!linhas.length) linhas = ["?"];
    tamTexto = (linhas.length > 1 ? 6 : 7.5) * (pctLetra / 100);
    const medir = document.createElement("canvas").getContext("2d")!;
    medir.font = `${peso} ${tamTexto * R}px ${fonte}`;
    const larg = Math.max(...linhas.map((l) => medir.measureText(l).width / R));
    const w = Math.max(MED.tecla, larg + 7), h = Math.max(MED.tecla, linhas.length * tamTexto * 1.12 + 7);
    cels = [{ x: 0, y: 0, w: w + 1, h: h + 1 }];
  } else {
    cels = posicoes(e.layout, Math.max(1, teclas.length)).map((q) => ({ x: q.x * MED.passo, y: q.y * MED.passo, w: MED.passo, h: MED.passo }));
  }
  const x0 = Math.min(...cels.map((c) => c.x - c.w / 2)) - 16, y0 = Math.min(...cels.map((c) => c.y - c.h / 2)) - 16;
  const x1 = Math.max(...cels.map((c) => c.x + c.w / 2)) + 16, y1 = Math.max(...cels.map((c) => c.y + c.h / 2)) + 16;
  const f = novaFolha(x0, y0, x1, y1);
  const enc = MED.margem - MED.raio; // célula + margem, antes de arredondar
  const base0 = desenhar(f, (c, px, py) => {
    cels.forEach((a, i) => {
      retangulo(c, px, py, a.x, a.y, a.w + enc * 2, a.h + enc * 2);
      cels.slice(i + 1).forEach((b) => {
        const vizinho = (Math.abs(a.x - b.x) === MED.passo && a.y === b.y) || (Math.abs(a.y - b.y) === MED.passo && a.x === b.x);
        if (vizinho) retangulo(c, px, py, (a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(a.x - b.x) + a.w + enc * 2, Math.abs(a.y - b.y) + a.h + enc * 2);
      });
    });
  });
  const contorno = engordar(base0, MED.raio);
  pecas.push(...corpoETampa({ ...comum, contorno, base: base0, switches: cels.map((c) => ({ x: c.x, y: c.y })) }));

  const redonda = perfilId === "thocky";
  if (base.modo === "texto") {
    const t0 = teclas[0];
    const corT = cor(t0?.cor ?? "branco");
    const corL = t0?.corLegenda ? cor(t0.corLegenda) : contraste(corT.hex);
    const c0 = cels[0];
    const fl = novaFolha(-c0.w / 2 - 3, -c0.h / 2 - 3, c0.w / 2 + 3, c0.h / 2 + 3);
    const leg = desenharLegenda(fl, "", 0, 0, tamTexto, fonte, peso, linhas);
    pecas.push(keycap({ nome: "Tecla do texto", w: c0.w - 1, h: c0.h - 1, perfil, redonda, folga, cor: corT, legenda: { folha: leg, cor: corL } }));
  } else {
    teclas.forEach((tc, i) => {
      const corT = cor(tc.cor ?? "branco");
      const corL = tc.corLegenda ? cor(tc.corLegenda) : contraste(corT.hex);
      const txt = legendaDaTecla(m, tc);
      const fl = novaFolha(-MED.tecla / 2 - 3, -MED.tecla / 2 - 3, MED.tecla / 2 + 3, MED.tecla / 2 + 3);
      const emoji = /\p{Extended_Pictographic}/u.test(txt);
      const leg = txt ? desenharLegenda(fl, txt, 0, 0, tamLegenda(txt, pctLetra, tc.tamanho ?? 100), emoji ? `'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',${fonte}` : fonte, peso) : null;
      pecas.push(keycap({ nome: `Tecla ${i + 1}${txt ? ` ${txt}` : ""}`, w: MED.tecla, h: MED.tecla, perfil, redonda, folga, cor: corT, legenda: leg ? { folha: leg, cor: corL } : null }));
    });
  }
  return pecas;
}

// ---------------------------------------------------------------------
// 📦 Arquivo .3mf (um .zip com o modelo em XML)
// ---------------------------------------------------------------------
const num = (n: number) => (Math.round(n * 1000) / 1000).toString();
const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function modeloXml(pecas: Peca[], titulo: string, descricao: string) {
  // cores (materiais)
  const cores: { nome: string; hex: string }[] = [];
  const idxCor = (hex: string, nome: string) => { let i = cores.findIndex((c) => c.hex === hex); if (i < 0) { cores.push({ nome, hex }); i = cores.length - 1; } return i; };
  pecas.forEach((p) => p.partes.forEach((pt) => idxCor(pt.cor, pt.corNome)));
  const out: string[] = [];
  out.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  out.push(`<model unit="millimeter" xml:lang="pt-BR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">`);
  out.push(`<metadata name="Title">${xml(titulo)}</metadata><metadata name="Designer">Monte seu clicker</metadata><metadata name="Description">${xml(descricao)}</metadata><metadata name="Application">ma online store</metadata>`);
  out.push(`<resources><basematerials id="1">${cores.map((c) => `<base name="${xml(c.nome)}" displaycolor="${c.hex.toUpperCase()}FF"/>`).join("")}</basematerials>`);
  let id = 2;
  const itens: { id: number; x: number; y: number }[] = [];
  // arruma as peças na mesa, em fileiras
  let cx = 10, cy = 10, alturaFila = 0;
  pecas.forEach((p) => {
    const l = limites(p.partes.map((pt) => pt.malha));
    const w = l.x1 - l.x0, h = l.y1 - l.y0;
    if (cx + w > 230 && cx > 10) { cx = 10; cy += alturaFila + 6; alturaFila = 0; }
    const dx = cx - l.x0, dy = cy - l.y0, dz = -l.z0;
    const ids: number[] = [];
    p.partes.forEach((pt) => {
      const pid = id++;
      ids.push(pid);
      const v: string[] = [], t: string[] = [];
      for (let i = 0; i < pt.malha.v.length; i += 3) v.push(`<vertex x="${num(pt.malha.v[i])}" y="${num(pt.malha.v[i + 1])}" z="${num(pt.malha.v[i + 2] + dz)}"/>`);
      for (let i = 0; i < pt.malha.t.length; i += 3) t.push(`<triangle v1="${pt.malha.t[i]}" v2="${pt.malha.t[i + 1]}" v3="${pt.malha.t[i + 2]}"/>`);
      out.push(`<object id="${pid}" type="model" name="${xml(pt.nome)}" pid="1" pindex="${idxCor(pt.cor, pt.corNome)}"><mesh><vertices>${v.join("")}</vertices><triangles>${t.join("")}</triangles></mesh></object>`);
    });
    if (ids.length === 1) itens.push({ id: ids[0], x: dx, y: dy });
    else {
      const gid = id++;
      out.push(`<object id="${gid}" type="model" name="${xml(p.nome)}"><components>${ids.map((i) => `<component objectid="${i}"/>`).join("")}</components></object>`);
      itens.push({ id: gid, x: dx, y: dy });
    }
    cx += w + 6; alturaFila = Math.max(alturaFila, h);
  });
  out.push(`</resources><build>${itens.map((i) => `<item objectid="${i.id}" transform="1 0 0 0 1 0 0 0 1 ${num(i.x)} ${num(i.y)} 0"/>`).join("")}</build></model>`);
  return out.join("\n");
}

// zip simples (sem compressão quando o navegador não tiver "deflate")
const TABELA_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b: Uint8Array) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = TABELA_CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
async function comprimir(b: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const s = new Blob([b as BlobPart]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  } catch { return null; }
}
async function zipar(arquivos: { nome: string; texto: string }[]) {
  const enc = new TextEncoder();
  const partes: Uint8Array[] = [], central: Uint8Array[] = [];
  let pos = 0;
  for (const a of arquivos) {
    const dados = enc.encode(a.texto), nome = enc.encode(a.nome);
    const comp = await comprimir(dados);
    const metodo = comp ? 8 : 0, corpo = comp ?? dados, crc = crc32(dados);
    const loc = new DataView(new ArrayBuffer(30));
    loc.setUint32(0, 0x04034b50, true); loc.setUint16(4, 20, true); loc.setUint16(6, 0x0800, true); loc.setUint16(8, metodo, true);
    loc.setUint32(14, crc, true); loc.setUint32(18, corpo.length, true); loc.setUint32(22, dados.length, true); loc.setUint16(26, nome.length, true);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true); cen.setUint16(8, 0x0800, true); cen.setUint16(10, metodo, true);
    cen.setUint32(16, crc, true); cen.setUint32(20, corpo.length, true); cen.setUint32(24, dados.length, true); cen.setUint16(28, nome.length, true); cen.setUint32(42, pos, true);
    partes.push(new Uint8Array(loc.buffer), nome, corpo);
    central.push(new Uint8Array(cen.buffer), nome);
    pos += 30 + nome.length + corpo.length;
  }
  const tamCentral = central.reduce((s, b) => s + b.length, 0);
  const fim = new DataView(new ArrayBuffer(22));
  fim.setUint32(0, 0x06054b50, true); fim.setUint16(8, arquivos.length, true); fim.setUint16(10, arquivos.length, true);
  fim.setUint32(12, tamCentral, true); fim.setUint32(16, pos, true);
  return new Blob([...partes, ...central, new Uint8Array(fim.buffer)] as BlobPart[], { type: "model/3mf" });
}

// ---------------------------------------------------------------------
// 🚀 O que o site chama
// ---------------------------------------------------------------------
export async function gerar3mf(m: Montador, e: Escolha, ficha: string[] = []): Promise<{ arquivo: Blob; nome: string; pecas: number; avisos: string[] }> {
  const base = m.bases.find((b) => b.id === e.baseId);
  if (!base) throw new Error("Escolha o tipo de clicker primeiro.");
  if (typeof document !== "undefined" && document.fonts?.ready) await document.fonts.ready;
  const fonte = fonteDe(m, e)?.css ?? "Arial, sans-serif";
  const avisos: string[] = [];
  let imagem: HTMLImageElement | null = null;
  const fotoForma = base.modo === "imagem" && !e.foto ? m.formas.find((x) => x.id === e.forma)?.foto ?? null : null;
  if (base.modo === "imagem" && (e.foto || fotoForma)) {
    try { imagem = await carregarImagem((e.foto || fotoForma)!); } catch { throw new Error("Não consegui abrir a imagem para gerar o arquivo."); }
    if (e.foto) avisos.push("Foto: o fundo foi tirado pela cor dos cantos. Confira o contorno no fatiador.");
  }
  // 🎉 lembrancinhas: um clicker por nome (até 10)
  const letra = capDeLetra(m);
  const nomes = (e.nomes ?? []).map((n) => limparLegenda(n.replace(/\s+/g, ""), base.maxTeclas)).filter(Boolean);
  const conjuntos: { rotulo: string; teclas: Tecla[]; e: Escolha }[] = nomes.length && letra
    ? nomes.slice(0, 10).map((n) => ({ rotulo: n, e: { ...e, layout: "fileira" as const }, teclas: [...n].map((ch) => ({ capId: letra.id, cor: e.teclas[0]?.cor ?? null, legenda: ch, corLegenda: e.teclas[0]?.corLegenda ?? null })) }))
    : [{ rotulo: "", teclas: e.teclas, e }];
  if (nomes.length > 10) avisos.push(`Só os 10 primeiros nomes foram para o arquivo (de ${nomes.length}).`);
  const pecas: Peca[] = [];
  conjuntos.forEach((c) => pecasDoClicker(m, c.e, c.teclas, fonte, imagem, !!e.foto).forEach((p) => pecas.push(c.rotulo ? { ...p, nome: `${c.rotulo} · ${p.nome}`, partes: p.partes.map((pt) => ({ ...pt, nome: `${c.rotulo} · ${pt.nome}` })) } : p)));
  if (base.modo === "blocos" && e.textura && !["lisa", "ripada", "pontos"].includes(e.textura)) avisos.push("Essa textura não sai no arquivo: use a textura do fatiador (ex.: fuzzy skin).");
  const titulo = `Clicker ${base.nome}`;
  const modelo = modeloXml(pecas, titulo, ficha.join(" | "));
  const arquivo = await zipar([
    { nome: "[Content_Types].xml", texto: `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>` },
    { nome: "_rels/.rels", texto: `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>` },
    { nome: "3D/3dmodel.model", texto: modelo },
  ]);
  const nomeArq = `clicker-${base.id}-${new Date().toISOString().slice(0, 10)}.3mf`;
  return { arquivo, nome: nomeArq, pecas: pecas.length, avisos };
}

export function baixarArquivo(b: Blob, nome: string) {
  const url = URL.createObjectURL(b);
  const a = document.createElement("a");
  a.href = url; a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
