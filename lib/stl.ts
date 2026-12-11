// =====================================================================
// 🧊 LEITOR DE ARQUIVO STL (o arquivo 3D que o cliente manda)
// Lê no próprio navegador (nada sai do aparelho só para isso) e devolve
// o tamanho da peça (largura × profundidade × altura, em mm), o volume
// e uma estimativa de peso em PLA. Aceita STL binário e em texto (ASCII).
// =====================================================================
export type InfoStl = { x: number; y: number; z: number; volumeCm3: number; pesoG: number; triangulos: number };

// Peso aproximado: PLA tem 1,24 g/cm³; com paredes + ~15% de preenchimento
// a peça usa por volta de 35% do material de uma peça maciça.
const DENSIDADE_PLA = 1.24;
const FATOR_PREENCHIMENTO = 0.35;

export function lerStl(buffer: ArrayBuffer): InfoStl {
  const dv = new DataView(buffer);
  const tris: number[][] = [];
  const n = buffer.byteLength >= 84 ? dv.getUint32(80, true) : 0;
  const binario = buffer.byteLength >= 84 && 84 + n * 50 === buffer.byteLength;
  if (binario) {
    for (let i = 0; i < n; i++) {
      const o = 84 + i * 50 + 12;
      const t: number[] = [];
      for (let k = 0; k < 9; k++) t.push(dv.getFloat32(o + k * 4, true));
      tris.push(t);
    }
  } else {
    const texto = new TextDecoder().decode(buffer);
    const nums = [...texto.matchAll(/vertex\s+([-\d.eE+]+)\s+([-\d.eE+]+)\s+([-\d.eE+]+)/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
    for (let i = 0; i + 2 < nums.length; i += 3) tris.push([...nums[i], ...nums[i + 1], ...nums[i + 2]]);
  }
  if (!tris.length) throw new Error("Não consegui ler esse arquivo STL.");
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  let vol = 0;
  for (const t of tris) {
    for (let v = 0; v < 3; v++) for (let e = 0; e < 3; e++) { const c = t[v * 3 + e]; if (c < min[e]) min[e] = c; if (c > max[e]) max[e] = c; }
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = t;
    vol += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
  }
  const volumeCm3 = Math.abs(vol) / 1000;
  const r = (v: number) => Math.round(v * 10) / 10;
  return { x: r(max[0] - min[0]), y: r(max[1] - min[1]), z: r(max[2] - min[2]), volumeCm3: r(volumeCm3), pesoG: Math.max(1, Math.round(volumeCm3 * DENSIDADE_PLA * FATOR_PREENCHIMENTO)), triangulos: tris.length };
}
