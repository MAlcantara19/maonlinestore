// =====================================================================
// 🖐️ MONTE SEU CLICKER (Vitra Clicks) — igual ao Gerador de Clicker
// Três jeitos de montar (cada "base" do painel é um deles):
//   ⌨️ BLOCOS: base com 1 a 10+ espaços e uma KEYCAP em cada (lisa, letra
//      ou símbolo), em fileira, coluna, grade, WASD ou setas.
//   🔤 TEXTO: uma tecla grande só, com 1 ou 2 linhas escritas.
//   🖼️ IMAGEM: a peça toma a forma de um desenho (patinha, coração,
//      gorro de Natal...) ou de uma foto que o cliente manda.
// Ajustes: perfil da keycap (low profile, standard), textura do corpo
// (lisa, pontinhos, ripada...), fonte, tamanho e peso da letra, cor da
// letra, tamanho do símbolo e lado da argola do chaveiro (+ mm).
// Tudo vai no pedido como uma FICHA TÉCNICA para refazer no gerador.
// Guardado em lojas.montador (painel → "🖐️ Monte seu clicker").
// =====================================================================
import { FORMAS_PADRAO, simboloPorEmoji, type FormaImagem } from "@/lib/simbolos";

export type CorMontador = { id: string; nome: string; hex: string; ativa: boolean };
export type ModoClicker = "blocos" | "texto" | "imagem";
export type LayoutId = "fileira" | "coluna" | "grade" | "wasd" | "setas";
export const LAYOUTS: { id: LayoutId; nome: string; en: string; fixo?: number; legendas?: string[] }[] = [
  { id: "fileira", nome: "Fileira", en: "Row" },
  { id: "coluna", nome: "Coluna", en: "Column" },
  { id: "grade", nome: "Grade", en: "Grid" },
  { id: "wasd", nome: "WASD", en: "WASD", fixo: 4, legendas: ["W", "A", "S", "D"] },
  { id: "setas", nome: "Setas", en: "Arrows", fixo: 4, legendas: ["▲", "◀", "▼", "▶"] },
];

// 🧱 Base / modelo
export type BaseMontador = {
  id: string; codigo: string; nome: string; descricao?: string;
  modo: ModoClicker;
  precoFixo: number; // a peça em si (com argola, se for chaveiro)
  precoPorTecla: number; // blocos: cada espaço · texto: cada linha a mais
  minTeclas: number; maxTeclas: number; // blocos: teclas · texto: linhas
  layouts: LayoutId[]; // blocos: arrumações possíveis (vazio = só fileira)
  extraFoto?: number; // imagem: a mais quando o cliente manda a própria foto
  cores: string[]; // ids das cores possíveis (vazio = todas as ativas)
  chaveiro: boolean;
  foto?: string | null;
  ativa: boolean; sobEncomenda: boolean;
};

// ⌨️ Keycap (blocos). "simbolo" com símbolo vazio = o cliente escolhe na biblioteca
export type TipoKeycap = "lisa" | "letra" | "simbolo";
export type KeycapMontador = {
  id: string; codigo: string; nome: string; tipo: TipoKeycap;
  simbolo: string; foto?: string | null; preco: number;
  cores: string[]; ativa: boolean; sobEncomenda: boolean;
};
export type ComplementoMontador = { id: string; codigo: string; nome: string; emoji: string; preco: number; ativa: boolean };
// Opções com nome do gerador (en) e acréscimo no preço
export type Opcao = { id: string; nome: string; en: string; descricao?: string; ativo: boolean; acrescimo: number; css?: string };

// Uma tecla montada
export type Tecla = { capId: string; cor: string | null; legenda: string; corLegenda?: string | null; tamanho?: number };

export type KitMontador = {
  id: string; nome: string; descricao: string;
  baseId: string; corBase?: string; teclas: Tecla[]; layout?: LayoutId;
  desconto: number; ativo: boolean; doMes?: boolean;
};
export type FotoGaleria = { id: string; foto: string; legenda: string; cliente: string; estrelas: number };

export type Montador = {
  versao: 3;
  ativo: boolean;
  titulo: string; subtitulo: string; marca: string;
  cores: CorMontador[];
  bases: BaseMontador[];
  keycaps: KeycapMontador[];
  complementos: ComplementoMontador[];
  kits: KitMontador[];
  perfis: Opcao[]; // perfil da keycap (acréscimo por tecla)
  texturas: Opcao[]; // textura de fora do corpo (acréscimo por peça)
  fontes: Opcao[]; // fontes das letras (css = fonte da prévia)
  formas: FormaImagem[]; // formatos do clicker por imagem
  ladoChaveiro: boolean; // cliente escolhe o lado da argola
  corDaLetra: boolean; // cliente escolhe a cor da letra/símbolo
  ajusteLetra: boolean; // cliente mexe no tamanho e no peso da letra
  maxLegenda: number; // caracteres numa tecla com letra
  maxLetrasTexto: number; // caracteres por linha no clicker de texto
  folga3d: number; // 🧊 arquivo 3MF: folga dos encaixes (mm) — aumente se a tecla ficar justa
  aviso: string; prazo: string;
  galeria: FotoGaleria[];
  surpresa: { ativo: boolean; preco: number; descricao: string };
  faixasQtd: { min: number; pct: number }[];
  corDesejada: boolean; lembrancinhas: boolean;
  cuidados: string; cupomVolta: string;
};

export const novoId = () => Math.random().toString(36).slice(2, 9);
const t = (capId: string, cor: string, legenda = "", corLegenda: string | null = null): Tecla => ({ capId, cor, legenda, corLegenda });

export const PERFIS_PADRAO: Opcao[] = [
  { id: "low", nome: "Low profile", en: "Low profile", descricao: "Baixinha, encaixa bem e fica mais bonita (recomendada)", ativo: true, acrescimo: 0 },
  { id: "standard", nome: "Tradicional", en: "Standard", descricao: "Tecla alta, igual à de teclado comum", ativo: true, acrescimo: 1 },
  { id: "thocky", nome: "Arredondada", en: "Thocky", descricao: "Mais redondinha (mais difícil de imprimir)", ativo: false, acrescimo: 1.5 },
];
export const TEXTURAS_PADRAO: Opcao[] = [
  { id: "lisa", nome: "Lisa", en: "Smooth", ativo: true, acrescimo: 0 },
  { id: "pontos", nome: "Pontinhos", en: "Dots", ativo: true, acrescimo: 2 },
  { id: "ripada", nome: "Ripada", en: "Fluted", ativo: true, acrescimo: 2 },
  { id: "diamante", nome: "Diamante", en: "Diamond", ativo: false, acrescimo: 3 },
  { id: "frisos", nome: "Frisos", en: "Ribs", ativo: false, acrescimo: 3 },
  { id: "chevron", nome: "Zigue-zague", en: "Chevron", ativo: false, acrescimo: 3 },
];
export const FONTES_PADRAO: Opcao[] = [
  { id: "arredondada", nome: "Arredondada", en: "Rounded", ativo: true, acrescimo: 0, css: "'Baloo 2', 'Nunito', system-ui, sans-serif" },
  { id: "classica", nome: "Clássica", en: "Sans", ativo: true, acrescimo: 0, css: "Arial, Helvetica, sans-serif" },
  { id: "teclado", nome: "De teclado", en: "Mono", ativo: true, acrescimo: 0, css: "'Courier New', ui-monospace, monospace" },
  { id: "elegante", nome: "Elegante", en: "Serif", ativo: true, acrescimo: 0, css: "Georgia, 'Times New Roman', serif" },
  { id: "divertida", nome: "Divertida", en: "Comic", ativo: true, acrescimo: 0, css: "'Comic Sans MS', 'Chalkboard SE', cursive" },
];

// Exemplo inicial (VitraForma). Preços ilustrativos: mude no painel.
export const EXEMPLO: Montador = {
  versao: 3,
  ativo: false,
  titulo: "Monte seu clicker",
  subtitulo: "Teclas com seu nome, um texto grandão ou a forma de um desenho. O valor aparece na hora!",
  marca: "Vitra Clicks",
  cores: [
    { id: "branco", nome: "Branco", hex: "#f7f5f2", ativa: true }, { id: "preto", nome: "Preto", hex: "#2b2b2e", ativa: true },
    { id: "bege", nome: "Bege", hex: "#cfc3a6", ativa: true }, { id: "salvia", nome: "Verde sálvia", hex: "#b7c9ad", ativa: true },
    { id: "lilas", nome: "Lilás", hex: "#c9b6f2", ativa: true }, { id: "rosa", nome: "Rosa", hex: "#f7b3cf", ativa: true },
    { id: "azul", nome: "Azul bebê", hex: "#a9c8f2", ativa: true }, { id: "amarelo", nome: "Amarelo", hex: "#f7dc7c", ativa: true },
    { id: "laranja", nome: "Laranja pêssego", hex: "#f9b98a", ativa: true }, { id: "verde", nome: "Verde", hex: "#4cc46a", ativa: true },
    { id: "roxo", nome: "Roxo", hex: "#6b3fd4", ativa: true }, { id: "cinza", nome: "Cinza", hex: "#6d6d73", ativa: true },
  ],
  bases: [
    { id: "teclas", codigo: "VC-BL-001", nome: "Clicker de teclas", descricao: "Uma tecla por letra ou símbolo, com argola", modo: "blocos", precoFixo: 8, precoPorTecla: 3, minTeclas: 1, maxTeclas: 10, layouts: ["fileira", "coluna", "grade", "wasd", "setas"], cores: [], chaveiro: true, ativa: true, sobEncomenda: false },
    { id: "mesa", codigo: "VC-BL-002", nome: "Clicker de mesa", descricao: "Sem argola, para deixar na mesa", modo: "blocos", precoFixo: 10, precoPorTecla: 3, minTeclas: 2, maxTeclas: 12, layouts: ["fileira", "grade", "wasd", "setas"], cores: [], chaveiro: false, ativa: true, sobEncomenda: false },
    { id: "texto", codigo: "VC-TX-001", nome: "Clicker de texto", descricao: "Uma tecla grandona com seu texto (1 ou 2 linhas)", modo: "texto", precoFixo: 20, precoPorTecla: 5, minTeclas: 1, maxTeclas: 2, layouts: [], cores: [], chaveiro: true, ativa: true, sobEncomenda: false },
    { id: "imagem", codigo: "VC-IM-001", nome: "Clicker por imagem", descricao: "A peça no formato de um desenho ou da sua foto", modo: "imagem", precoFixo: 22, precoPorTecla: 0, minTeclas: 1, maxTeclas: 1, layouts: [], extraFoto: 8, cores: [], chaveiro: true, ativa: true, sobEncomenda: false },
  ],
  keycaps: [
    { id: "lisa", codigo: "VC-KC-001", nome: "Lisa", tipo: "lisa", simbolo: "", preco: 3, cores: [], ativa: true, sobEncomenda: false },
    { id: "letra", codigo: "VC-KC-002", nome: "Letra", tipo: "letra", simbolo: "A", preco: 4, cores: [], ativa: true, sobEncomenda: false },
    { id: "simbolo", codigo: "VC-KC-003", nome: "Símbolo", tipo: "simbolo", simbolo: "", preco: 4.5, cores: [], ativa: true, sobEncomenda: false },
  ],
  complementos: [
    { id: "mosquetao", codigo: "VC-CP-001", nome: "Mosquetão", emoji: "🔗", preco: 3, ativa: true },
  ],
  kits: [
    { id: "love", nome: "Kit LOVE", descricao: "L-O-V-E brancas com letra rosa", baseId: "teclas", corBase: "branco", layout: "fileira", teclas: [t("letra", "branco", "L", "rosa"), t("letra", "branco", "O", "rosa"), t("letra", "branco", "V", "rosa"), t("letra", "branco", "E", "rosa")], desconto: 10, ativo: true, doMes: true },
    { id: "trio", nome: "Trio clássico", descricao: "3 teclas lisas verde sálvia", baseId: "teclas", corBase: "branco", layout: "fileira", teclas: [t("lisa", "salvia"), t("lisa", "salvia"), t("lisa", "salvia")], desconto: 10, ativo: true },
    { id: "gamer", nome: "Kit Gamer", descricao: "WASD pretas na base roxa", baseId: "teclas", corBase: "roxo", layout: "wasd", teclas: [t("letra", "preto", "W", "branco"), t("letra", "preto", "A", "branco"), t("letra", "preto", "S", "branco"), t("letra", "preto", "D", "branco")], desconto: 10, ativo: true },
    { id: "fofura", nome: "Kit Fofura", descricao: "Coração, patinha e carinha", baseId: "teclas", corBase: "branco", layout: "fileira", teclas: [t("simbolo", "branco", "❤", "rosa"), t("simbolo", "branco", "🐾", "laranja"), t("simbolo", "branco", "☺", "laranja")], desconto: 10, ativo: true },
    { id: "unica", nome: "Click único", descricao: "1 tecla bege, o mais fofinho", baseId: "teclas", corBase: "bege", layout: "fileira", teclas: [t("lisa", "bege")], desconto: 0, ativo: true },
  ],
  perfis: PERFIS_PADRAO,
  texturas: TEXTURAS_PADRAO,
  fontes: FONTES_PADRAO,
  formas: FORMAS_PADRAO,
  ladoChaveiro: true, corDaLetra: true, ajusteLetra: true,
  maxLegenda: 2, maxLetrasTexto: 10, folga3d: 0.15,
  aviso: "Contém peças pequenas. Não indicado para menores de 3 anos.",
  prazo: "Produzido sob encomenda · prazo confirmado no WhatsApp",
  galeria: [],
  surpresa: { ativo: true, preco: 25, descricao: "A gente monta um clicker surpresa pra você (pode ter seu nome!) 🎁" },
  faixasQtd: [{ min: 5, pct: 10 }, { min: 10, pct: 15 }, { min: 20, pct: 20 }],
  corDesejada: true, lembrancinhas: true,
  cuidados: "Não deixe no sol forte nem dentro do carro quente. Limpe com pano úmido. As teclas encaixam como as de teclado: dá para trocar! Contém peças pequenas: não indicado para menores de 3 anos. Clique à vontade! 💜",
  cupomVolta: "VOLTEI",
};

// Junta o que veio do banco com o padrão (campos novos nunca quebram).
// Modelo antigo (antes da versão 3)? Usa o exemplo novo, mantendo os
// textos, a galeria e as configurações gerais da loja.
export function lerMontador(dados: unknown): Montador | null {
  if (!dados || typeof dados !== "object") return null;
  const d = dados as Partial<Montador> & { versao?: number };
  const geral = {
    ativo: d.ativo ?? EXEMPLO.ativo, marca: d.marca ?? EXEMPLO.marca, titulo: d.titulo ?? EXEMPLO.titulo,
    aviso: d.aviso ?? EXEMPLO.aviso, prazo: d.prazo ?? EXEMPLO.prazo, galeria: Array.isArray(d.galeria) ? d.galeria : [],
    surpresa: { ...EXEMPLO.surpresa, ...(d.surpresa ?? {}) }, faixasQtd: Array.isArray(d.faixasQtd) ? d.faixasQtd : EXEMPLO.faixasQtd,
    corDesejada: d.corDesejada ?? EXEMPLO.corDesejada, lembrancinhas: d.lembrancinhas ?? EXEMPLO.lembrancinhas,
    cupomVolta: d.cupomVolta ?? EXEMPLO.cupomVolta,
  };
  if (d.versao !== 3) return { ...EXEMPLO, ...geral };
  const junta = (lista: Opcao[] | undefined, padrao: Opcao[]) => padrao.map((p) => ({ ...p, ...(lista?.find((x) => x.id === p.id) ?? {}) }));
  return {
    ...EXEMPLO, ...d, ...geral, versao: 3,
    cores: d.cores ?? [], bases: (d.bases ?? []).map((b) => ({ ...b, modo: b.modo ?? "blocos", layouts: b.layouts ?? ["fileira"] })),
    keycaps: d.keycaps ?? [], complementos: d.complementos ?? [], kits: d.kits ?? [],
    perfis: junta(d.perfis, PERFIS_PADRAO), texturas: junta(d.texturas, TEXTURAS_PADRAO), fontes: junta(d.fontes, FONTES_PADRAO),
    formas: Array.isArray(d.formas) ? d.formas : FORMAS_PADRAO,
  };
}

export const coresDaPeca = (m: Montador, ids: string[]) => {
  const ativas = m.cores.filter((c) => c.ativa);
  return ids.length ? ativas.filter((c) => ids.includes(c.id)) : ativas;
};

export type Lado = "esquerda" | "direita" | "cima" | "baixo";
export type Peso = "normal" | "negrito" | "extra";

// O que o cliente escolheu
export type Escolha = {
  baseId: string | null; corBase: string | null;
  teclas: Tecla[]; // blocos: na ordem do layout · texto: [0] = a tecla grande
  complementos: Record<string, number>;
  kitId: string | null;
  quantidade?: number;
  nomes?: string[]; // 🎉 lembrancinhas
  corDesejada?: string;
  layout?: LayoutId; perfil?: string; textura?: string;
  fonte?: string; peso?: Peso; tamanhoLetra?: number; // % (60 a 130)
  lado?: Lado; deslocamento?: number; // argola: lado + mm
  linhas?: string[]; // 🔤 texto
  forma?: string | null; foto?: string | null; // 🖼️ imagem
};

// 📐 Onde fica cada tecla (em "teclas": x e y)
export function posicoes(layout: LayoutId | undefined, n: number): { x: number; y: number }[] {
  if (layout === "wasd" || layout === "setas") return [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }].slice(0, n);
  if (layout === "coluna") return Array.from({ length: n }, (_, i) => ({ x: 0, y: i }));
  if (layout === "grade") { const c = Math.ceil(Math.sqrt(n)); return Array.from({ length: n }, (_, i) => ({ x: i % c, y: Math.floor(i / c) })); }
  return Array.from({ length: n }, (_, i) => ({ x: i, y: 0 }));
}

export const descontoQtd = (m: Montador, qtd: number) => [...m.faixasQtd].sort((a, b) => b.min - a.min).find((f) => qtd >= f.min)?.pct ?? 0;
export const capDeLetra = (m: Montador) => m.keycaps.find((k) => k.ativa && k.tipo === "letra") ?? null;
export const capDeSimbolo = (m: Montador) => m.keycaps.find((k) => k.ativa && k.tipo === "simbolo" && !k.simbolo) ?? m.keycaps.find((k) => k.ativa && k.tipo === "simbolo") ?? null;
export const limparLegenda = (txt: string, max: number) => txt.toUpperCase().replace(/[^\p{L}\p{N}!?&+#@♥★♪.]/gu, "").slice(0, Math.max(1, max));
// Texto do clicker grande: mantém minúsculas e espaços
export const limparLinha = (txt: string, max: number) => txt.replace(/[^\p{L}\p{N}!?&+#@♥★♪.,:'\- ]/gu, "").slice(0, Math.max(1, max));

// O que aparece em cima da tecla
export function legendaDaTecla(m: Montador, tc: Tecla) {
  const cap = m.keycaps.find((k) => k.id === tc.capId);
  if (!cap || cap.tipo === "lisa") return "";
  return cap.tipo === "letra" ? tc.legenda : tc.legenda || cap.simbolo;
}

const opcao = (lista: Opcao[], id: string | undefined) => lista.find((x) => x.id === id && x.ativo) ?? lista.find((x) => x.ativo) ?? null;
export const perfilDe = (m: Montador, e: Escolha) => opcao(m.perfis, e.perfil);
export const texturaDe = (m: Montador, e: Escolha) => opcao(m.texturas, e.textura);
export const fonteDe = (m: Montador, e: Escolha) => opcao(m.fontes, e.fonte);

export type LinhaOrcamento = { codigo: string; nome: string; cor: string | null; qtd: number; preco: number; sobEncomenda: boolean };

export function orcamento(m: Montador, e: Escolha) {
  const base = m.bases.find((b) => b.id === e.baseId) ?? null;
  const nomeCor = (id: string | null | undefined) => m.cores.find((c) => c.id === id)?.nome ?? null;
  const linhas: LinhaOrcamento[] = [];
  const modo = base?.modo ?? "blocos";
  const nomes = modo === "blocos" ? (e.nomes ?? []).map((n) => limparLegenda(n.replace(/\s+/g, ""), 30)).filter(Boolean) : [];
  const letra = capDeLetra(m);
  const perfil = perfilDe(m, e), textura = texturaDe(m, e);
  const teclasN = modo === "blocos" ? e.teclas.length : 1;
  const pecas = nomes.length && base ? nomes.length : 1;

  if (base && modo === "blocos" && nomes.length && letra) {
    const totalLetras = nomes.reduce((s, n) => s + Math.min(n.length, base.maxTeclas), 0);
    linhas.push({ codigo: base.codigo, nome: `${base.nome} (${nomes.length}x)`, cor: nomeCor(e.corBase), qtd: nomes.length, preco: base.precoFixo, sobEncomenda: base.sobEncomenda });
    linhas.push({ codigo: `${base.codigo}-T`, nome: "Espaços de tecla", cor: null, qtd: totalLetras, preco: base.precoPorTecla, sobEncomenda: false });
    linhas.push({ codigo: letra.codigo, nome: `Tecla ${letra.nome.toLowerCase()}: ${nomes.join(", ")}`, cor: nomeCor(e.teclas[0]?.cor), qtd: totalLetras, preco: letra.preco, sobEncomenda: letra.sobEncomenda });
    if (perfil?.acrescimo) linhas.push({ codigo: "PERFIL", nome: `Keycap ${perfil.nome}`, cor: null, qtd: totalLetras, preco: perfil.acrescimo, sobEncomenda: false });
  } else if (base && modo === "blocos") {
    linhas.push({ codigo: base.codigo, nome: `${base.nome} · ${teclasN} ${teclasN === 1 ? "tecla" : "teclas"}`, cor: nomeCor(e.corBase), qtd: 1, preco: base.precoFixo + base.precoPorTecla * teclasN, sobEncomenda: base.sobEncomenda });
    const grupos = new Map<string, { cap: KeycapMontador; cor: string | null; legendas: string[] }>();
    e.teclas.forEach((tc) => {
      const cap = m.keycaps.find((k) => k.id === tc.capId);
      if (!cap) return;
      const chave = `${cap.id}|${tc.cor}`;
      const g = grupos.get(chave) ?? { cap, cor: tc.cor, legendas: [] };
      g.legendas.push(cap.tipo === "lisa" ? "" : legendaDaTecla(m, tc));
      grupos.set(chave, g);
    });
    grupos.forEach((g) => {
      const ls = g.legendas.filter(Boolean);
      linhas.push({ codigo: g.cap.codigo, nome: `Tecla ${g.cap.nome.toLowerCase()}${ls.length ? ` “${ls.join(" ")}”` : ""}`, cor: nomeCor(g.cor), qtd: g.legendas.length, preco: g.cap.preco, sobEncomenda: g.cap.sobEncomenda });
    });
    if (perfil?.acrescimo) linhas.push({ codigo: "PERFIL", nome: `Keycap ${perfil.nome}`, cor: null, qtd: teclasN, preco: perfil.acrescimo, sobEncomenda: false });
  } else if (base && modo === "texto") {
    const ls = (e.linhas ?? []).map((l) => l.trim()).filter(Boolean);
    const n = Math.max(1, ls.length);
    linhas.push({ codigo: base.codigo, nome: `${base.nome}${ls.length ? ` “${ls.join(" / ")}”` : ""}`, cor: nomeCor(e.corBase), qtd: 1, preco: base.precoFixo + base.precoPorTecla * (n - 1), sobEncomenda: base.sobEncomenda });
    if (perfil?.acrescimo) linhas.push({ codigo: "PERFIL", nome: `Keycap ${perfil.nome}`, cor: null, qtd: 1, preco: perfil.acrescimo, sobEncomenda: false });
  } else if (base && modo === "imagem") {
    const forma = m.formas.find((f) => f.id === e.forma);
    linhas.push({ codigo: base.codigo, nome: `${base.nome}: ${e.foto ? "foto do cliente" : forma?.nome ?? "escolher formato"}`, cor: nomeCor(e.corBase), qtd: 1, preco: base.precoFixo, sobEncomenda: base.sobEncomenda });
    if (e.foto && base.extraFoto) linhas.push({ codigo: "FOTO", nome: "Modelagem da sua foto", cor: null, qtd: 1, preco: base.extraFoto, sobEncomenda: false });
  }
  if (base && textura?.acrescimo) linhas.push({ codigo: "TEXTURA", nome: `Corpo ${textura.nome.toLowerCase()}`, cor: null, qtd: pecas, preco: textura.acrescimo, sobEncomenda: false });
  m.complementos.forEach((c) => {
    const q = e.complementos[c.id] ?? 0;
    if (base && q > 0 && c.ativa) linhas.push({ codigo: c.codigo, nome: c.nome, cor: null, qtd: q * pecas, preco: c.preco, sobEncomenda: false });
  });

  const somaLinhas = linhas.reduce((s, l) => s + l.preco * l.qtd, 0);
  const qtd = nomes.length && base ? nomes.length : Math.max(1, e.quantidade ?? 1);
  const bruto = nomes.length && base ? somaLinhas : somaLinhas * qtd;
  const kit = m.kits.find((k) => k.id === e.kitId && k.ativo) ?? null;
  const pctQtd = descontoQtd(m, qtd);
  const pct = Math.max(kit?.desconto ?? 0, pctQtd);
  const desconto = Math.round(bruto * pct) / 100;
  return {
    base, modo, linhas, subtotal: bruto, desconto, pct, porQtd: pctQtd > 0 && pctQtd >= (kit?.desconto ?? 0),
    total: bruto - desconto, kit, qtd, nomes, teclas: teclasN, sobEncomenda: linhas.some((l) => l.sobEncomenda),
  };
}

// 🧾 FICHA TÉCNICA: tudo o que precisa para refazer no Gerador de Clicker
// (nomes do gerador entre parênteses). Vai no pedido e no WhatsApp.
export function fichaTecnica(m: Montador, e: Escolha): string[] {
  const base = m.bases.find((b) => b.id === e.baseId);
  if (!base) return [];
  const cor = (id: string | null | undefined) => m.cores.find((c) => c.id === id)?.nome ?? "—";
  const perfil = perfilDe(m, e), textura = texturaDe(m, e), fonte = fonteDe(m, e);
  const layout = LAYOUTS.find((l) => l.id === (e.layout ?? "fileira"));
  const peso = { normal: "normal", negrito: "negrito", extra: "extra negrito" }[e.peso ?? "negrito"];
  const letra = `${fonte?.nome ?? "padrão"} (${fonte?.en ?? "-"}), ${peso}, ${e.tamanhoLetra ?? 100}%`;
  const f: string[] = [];
  if (base.modo === "blocos") {
    f.push(`Tipo: Blocos (Blocks) · Layout: ${layout?.nome} (${layout?.en}) · ${e.teclas.length} teclas`);
    f.push(`Keycap: ${perfil?.nome ?? "-"} (${perfil?.en ?? "-"}) · Letra: ${letra}`);
    if (!e.nomes?.length) f.push(`Teclas: ${e.teclas.map((tc, i) => {
      const cap = m.keycaps.find((k) => k.id === tc.capId);
      const leg = legendaDaTecla(m, tc);
      const sim = cap?.tipo === "simbolo" ? simboloPorEmoji(leg) : null;
      const oque = cap?.tipo === "lisa" || !leg ? "lisa" : sim ? `símbolo ${sim.n} (${sim.en})` : `“${leg}”`;
      return `${i + 1}) ${oque} · tecla ${cor(tc.cor)}${leg ? ` · desenho ${cor(tc.corLegenda ?? null)}` : ""}${tc.tamanho && tc.tamanho !== 100 ? ` · ${tc.tamanho}%` : ""}`;
    }).join(" | ")}`);
  } else if (base.modo === "texto") {
    f.push(`Tipo: Texto (Text) · Linhas: ${(e.linhas ?? []).filter((l) => l.trim()).map((l) => `“${l.trim()}”`).join(" / ") || "—"}`);
    f.push(`Keycap: ${perfil?.nome ?? "-"} (${perfil?.en ?? "-"}) · Letra: ${letra} · tecla ${cor(e.teclas[0]?.cor)} · letra ${cor(e.teclas[0]?.corLegenda ?? null)}`);
  } else {
    const forma = m.formas.find((x) => x.id === e.forma);
    f.push(`Tipo: Imagem (Image) · ${e.foto ? `Foto do cliente: ${e.foto}` : `Formato: ${forma?.nome ?? "—"}`}`);
  }
  f.push(`Corpo: ${cor(e.corBase)} · textura ${textura?.nome ?? "-"} (${textura?.en ?? "-"})`);
  if (base.chaveiro) f.push(`Chaveiro (Keychain): ${e.lado ?? "esquerda"}${e.deslocamento ? `, ${e.deslocamento > 0 ? "+" : ""}${e.deslocamento} mm` : ", 0 mm"}`);
  return f;
}

// 🔗 Montagem num link (o WhatsApp leva; abrindo, o montador volta igualzinho)
export function codificarMontagem(e: Escolha): string {
  const bytes = new TextEncoder().encode(JSON.stringify(e));
  let s = ""; bytes.forEach((b) => { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function lerMontagem(codigo: string | null | undefined): Escolha | null {
  if (!codigo) return null;
  try {
    const s = atob(codigo.replace(/-/g, "+").replace(/_/g, "/"));
    const e = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0)))) as Escolha;
    return e && typeof e === "object" && Array.isArray(e.teclas) ? { ...e, complementos: e.complementos ?? {}, kitId: e.kitId ?? null } : null;
  } catch { return null; }
}
