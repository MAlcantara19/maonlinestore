// =====================================================================
// 🖐️ MONTE SEU CLICKER (Vitra Clicks) — clicker de TECLAS de teclado
//   Base (a "carreirinha", como um pedacinho de teclado) com 1 a 10+
//   espaços → em cada espaço vai uma KEYCAP (tecla igual à de teclado,
//   mesmo encaixe): lisa, com letra ou com desenho, na cor que quiser.
//   O preço cresce com o número de teclas.
// Tudo fica guardado em lojas.montador e é editado no painel →
// "🖐️ Monte seu clicker". Montadores antigos (peça + acessórios) são
// trocados sozinhos por este modelo novo.
// =====================================================================

export type CorMontador = { id: string; nome: string; hex: string; ativa: boolean };

// 🧱 Base: a fileira onde as teclas encaixam
export type BaseMontador = {
  id: string; codigo: string; nome: string; descricao?: string;
  precoFixo: number; // a base em si (com argola, se for chaveiro)
  precoPorTecla: number; // cada espaço a mais na fileira
  minTeclas: number; maxTeclas: number;
  cores: string[]; // ids das cores possíveis (vazio = todas as ativas)
  chaveiro: boolean; // tem argola para chaveiro?
  foto?: string | null;
  ativa: boolean; sobEncomenda: boolean;
};

// ⌨️ Keycap: a tecla que vai em cada espaço
export type TipoKeycap = "lisa" | "letra" | "desenho";
export type KeycapMontador = {
  id: string; codigo: string; nome: string; tipo: TipoKeycap;
  simbolo: string; // desenho: emoji/símbolo que aparece na prévia (ex.: ❤️)
  foto?: string | null;
  preco: number;
  cores: string[]; // vazio = todas as ativas
  ativa: boolean; sobEncomenda: boolean;
};

// 🔗 Complementos: mosquetão, corrente, pingente...
export type ComplementoMontador = { id: string; codigo: string; nome: string; emoji: string; preco: number; ativa: boolean };

// Uma tecla montada (em um espaço da base)
export type Tecla = { capId: string; cor: string | null; legenda: string };

export type KitMontador = {
  id: string; nome: string; descricao: string;
  baseId: string; corBase?: string; teclas: Tecla[];
  desconto: number; ativo: boolean; doMes?: boolean;
};
export type FotoGaleria = { id: string; foto: string; legenda: string; cliente: string; estrelas: number };

export type Montador = {
  versao: 2;
  ativo: boolean;
  titulo: string; subtitulo: string; marca: string;
  cores: CorMontador[];
  bases: BaseMontador[];
  keycaps: KeycapMontador[];
  complementos: ComplementoMontador[];
  kits: KitMontador[];
  maxLegenda: number; // quantos caracteres cabem numa tecla com letra (ex.: 1 = "A", 3 = "ESC")
  aviso: string; prazo: string;
  galeria: FotoGaleria[]; // 📸 montagens reais de clientes
  surpresa: { ativo: boolean; preco: number; descricao: string }; // 🎁 "Surpreenda-me"
  faixasQtd: { min: number; pct: number }[]; // 📦 preço por quantidade
  corDesejada: boolean; // 🎨 cliente pode pedir outra cor (confirmada no WhatsApp)
  lembrancinhas: boolean; // 🎉 vários nomes (cada nome vira um clicker)
  cuidados: string; // 🧸 texto do cartão de cuidados que vai no pacote
  cupomVolta: string; // 🎟️ cupom impresso no cartão de cuidados
};

export const novoId = () => Math.random().toString(36).slice(2, 9);

const t = (capId: string, cor: string, legenda = ""): Tecla => ({ capId, cor, legenda });

// Exemplo inicial (VitraForma). Preços ilustrativos: mude no painel.
export const EXEMPLO: Montador = {
  versao: 2,
  ativo: false,
  titulo: "Monte seu clicker",
  subtitulo: "Escolha quantas teclas, as cores e o que vai em cada uma. O valor aparece na hora!",
  marca: "Vitra Clicks",
  cores: [
    { id: "branco", nome: "Branco", hex: "#f7f5f2", ativa: true }, { id: "preto", nome: "Preto", hex: "#2b2b2e", ativa: true },
    { id: "bege", nome: "Bege", hex: "#cfc3a6", ativa: true }, { id: "salvia", nome: "Verde sálvia", hex: "#b7c9ad", ativa: true },
    { id: "lilas", nome: "Lilás", hex: "#c9b6f2", ativa: true }, { id: "rosa", nome: "Rosa", hex: "#f7b3cf", ativa: true },
    { id: "azul", nome: "Azul bebê", hex: "#a9c8f2", ativa: true }, { id: "amarelo", nome: "Amarelo", hex: "#f7dc7c", ativa: true },
    { id: "roxo", nome: "Roxo", hex: "#6b3fd4", ativa: true }, { id: "cinza", nome: "Cinza", hex: "#9a9aa1", ativa: true },
  ],
  bases: [
    { id: "chaveiro", codigo: "VC-BS-001", nome: "Clicker chaveiro", descricao: "Fileira de teclas com argola", precoFixo: 8, precoPorTecla: 3, minTeclas: 1, maxTeclas: 10, cores: [], chaveiro: true, ativa: true, sobEncomenda: false },
    { id: "mesa", codigo: "VC-BS-002", nome: "Clicker de mesa", descricao: "Base mais firme, para deixar na mesa", precoFixo: 12, precoPorTecla: 3, minTeclas: 2, maxTeclas: 12, cores: [], chaveiro: false, ativa: true, sobEncomenda: false },
  ],
  keycaps: [
    { id: "lisa", codigo: "VC-KC-001", nome: "Tecla lisa", tipo: "lisa", simbolo: "", preco: 3, cores: [], ativa: true, sobEncomenda: false },
    { id: "letra", codigo: "VC-KC-002", nome: "Tecla com letra", tipo: "letra", simbolo: "A", preco: 4, cores: [], ativa: true, sobEncomenda: false },
    { id: "coracao", codigo: "VC-KC-101", nome: "Coração", tipo: "desenho", simbolo: "❤", preco: 4.5, cores: [], ativa: true, sobEncomenda: false },
    { id: "estrela", codigo: "VC-KC-102", nome: "Estrela", tipo: "desenho", simbolo: "★", preco: 4.5, cores: [], ativa: true, sobEncomenda: false },
    { id: "pata", codigo: "VC-KC-103", nome: "Patinha", tipo: "desenho", simbolo: "🐾", preco: 4.5, cores: [], ativa: true, sobEncomenda: false },
    { id: "sorriso", codigo: "VC-KC-104", nome: "Carinha feliz", tipo: "desenho", simbolo: "☺", preco: 4.5, cores: [], ativa: true, sobEncomenda: false },
    { id: "raio", codigo: "VC-KC-105", nome: "Raio", tipo: "desenho", simbolo: "⚡", preco: 4.5, cores: [], ativa: true, sobEncomenda: false },
    { id: "controle", codigo: "VC-KC-106", nome: "Controle", tipo: "desenho", simbolo: "🎮", preco: 4.5, cores: [], ativa: true, sobEncomenda: false },
  ],
  complementos: [
    { id: "mosquetao", codigo: "VC-CP-001", nome: "Mosquetão", emoji: "🔗", preco: 3, ativa: true },
    { id: "pingente", codigo: "VC-CP-002", nome: "Pingente coração", emoji: "💗", preco: 3, ativa: true },
  ],
  kits: [
    { id: "trio", nome: "Trio clássico", descricao: "3 teclas lisas verde sálvia", baseId: "chaveiro", corBase: "salvia", teclas: [t("lisa", "salvia"), t("lisa", "salvia"), t("lisa", "salvia")], desconto: 10, ativo: true },
    { id: "love", nome: "Kit LOVE", descricao: "L-O-V-E em rosa, base branca", baseId: "chaveiro", corBase: "branco", teclas: [t("letra", "rosa", "L"), t("letra", "rosa", "O"), t("letra", "rosa", "V"), t("letra", "rosa", "E")], desconto: 10, ativo: true, doMes: true },
    { id: "gamer", nome: "Kit Gamer", descricao: "W-A-S-D pretas com base roxa", baseId: "chaveiro", corBase: "roxo", teclas: [t("letra", "preto", "W"), t("letra", "preto", "A"), t("letra", "preto", "S"), t("letra", "preto", "D")], desconto: 10, ativo: true },
    { id: "unica", nome: "Click único", descricao: "1 tecla bege, o mais fofinho", baseId: "chaveiro", corBase: "bege", teclas: [t("lisa", "bege")], desconto: 0, ativo: true },
    { id: "fofura", nome: "Kit Fofura", descricao: "Coração, patinha e estrela em lilás", baseId: "chaveiro", corBase: "lilas", teclas: [t("coracao", "rosa"), t("pata", "branco"), t("estrela", "amarelo")], desconto: 10, ativo: true },
  ],
  maxLegenda: 3,
  aviso: "Contém peças pequenas. Não indicado para menores de 3 anos.",
  prazo: "Produzido sob encomenda · prazo confirmado no WhatsApp",
  galeria: [],
  surpresa: { ativo: true, preco: 25, descricao: "A gente monta um clicker surpresa pra você (pode ter seu nome!) 🎁" },
  faixasQtd: [{ min: 5, pct: 10 }, { min: 10, pct: 15 }, { min: 20, pct: 20 }],
  corDesejada: true,
  lembrancinhas: true,
  cuidados: "Não deixe no sol forte nem dentro do carro quente. Limpe com pano úmido. As teclas encaixam como as de teclado: dá para trocar! Contém peças pequenas: não indicado para menores de 3 anos. Clique à vontade! 💜",
  cupomVolta: "VOLTEI",
};

// Junta o que veio do banco com o padrão (campos novos nunca quebram).
// Montador do modelo antigo (peça + acessórios)? Usa o modelo novo,
// mantendo os textos, galeria e configurações gerais da loja.
export function lerMontador(dados: unknown): Montador | null {
  if (!dados || typeof dados !== "object") return null;
  const d = dados as Partial<Montador> & { keycaps?: unknown };
  const geral = {
    ativo: d.ativo ?? EXEMPLO.ativo, marca: d.marca ?? EXEMPLO.marca, titulo: d.titulo ?? EXEMPLO.titulo,
    aviso: d.aviso ?? EXEMPLO.aviso, prazo: d.prazo ?? EXEMPLO.prazo, galeria: Array.isArray(d.galeria) ? d.galeria : [],
    surpresa: { ...EXEMPLO.surpresa, ...(d.surpresa ?? {}) }, faixasQtd: Array.isArray(d.faixasQtd) ? d.faixasQtd : EXEMPLO.faixasQtd,
    corDesejada: d.corDesejada ?? EXEMPLO.corDesejada, lembrancinhas: d.lembrancinhas ?? EXEMPLO.lembrancinhas,
    cupomVolta: d.cupomVolta ?? EXEMPLO.cupomVolta,
  };
  if (!Array.isArray(d.keycaps)) return { ...EXEMPLO, ...geral }; // modelo antigo → novo
  return {
    ...EXEMPLO, ...d, ...geral, versao: 2,
    subtitulo: d.subtitulo ?? EXEMPLO.subtitulo, cuidados: d.cuidados ?? EXEMPLO.cuidados,
    cores: d.cores ?? [], bases: d.bases ?? [], keycaps: d.keycaps as KeycapMontador[], complementos: d.complementos ?? [], kits: d.kits ?? [],
    maxLegenda: d.maxLegenda ?? EXEMPLO.maxLegenda,
  };
}

export const coresDaPeca = (m: Montador, ids: string[]) => {
  const ativas = m.cores.filter((c) => c.ativa);
  return ids.length ? ativas.filter((c) => ids.includes(c.id)) : ativas;
};

// O que o cliente escolheu
export type Escolha = {
  baseId: string | null; corBase: string | null;
  teclas: Tecla[]; // uma por espaço da base, da esquerda para a direita
  complementos: Record<string, number>;
  kitId: string | null;
  quantidade?: number; // unidades iguais
  nomes?: string[]; // 🎉 lembrancinhas: cada nome vira um clicker com as letras
  corDesejada?: string; // 🎨 "quero rosa bebê ou lilás"
};

// 📦 Desconto pela quantidade (a maior faixa alcançada)
export const descontoQtd = (m: Montador, qtd: number) => [...m.faixasQtd].sort((a, b) => b.min - a.min).find((f) => qtd >= f.min)?.pct ?? 0;

// A tecla "com letra" usada para escrever nomes
export const capDeLetra = (m: Montador) => m.keycaps.find((k) => k.ativa && k.tipo === "letra") ?? null;

// Limpa o que o cliente digita numa tecla (letras, números e alguns símbolos)
export const limparLegenda = (txt: string, max: number) => txt.toUpperCase().replace(/[^\p{L}\p{N}!?&+#@♥★♪.]/gu, "").slice(0, Math.max(1, max));

export type LinhaOrcamento = { codigo: string; nome: string; cor: string | null; qtd: number; preco: number; sobEncomenda: boolean };

export function orcamento(m: Montador, e: Escolha) {
  const base = m.bases.find((b) => b.id === e.baseId) ?? null;
  const nomeCor = (id: string | null) => m.cores.find((c) => c.id === id)?.nome ?? null;
  const linhas: LinhaOrcamento[] = [];
  const nomes = (e.nomes ?? []).map((n) => limparLegenda(n.replace(/\s+/g, ""), 30)).filter(Boolean);
  const letra = capDeLetra(m);
  const teclasN = e.teclas.length;

  if (base && nomes.length && letra) {
    // 🎉 Lembrancinhas: cada nome = 1 clicker com uma tecla por letra
    const totalLetras = nomes.reduce((s, n) => s + Math.min(n.length, base.maxTeclas), 0);
    linhas.push({ codigo: base.codigo, nome: `${base.nome} (${nomes.length}x)`, cor: nomeCor(e.corBase), qtd: nomes.length, preco: base.precoFixo, sobEncomenda: base.sobEncomenda });
    linhas.push({ codigo: `${base.codigo}-T`, nome: "Espaços de tecla", cor: null, qtd: totalLetras, preco: base.precoPorTecla, sobEncomenda: false });
    linhas.push({ codigo: letra.codigo, nome: `${letra.nome}: ${nomes.join(", ")}`, cor: nomeCor(e.teclas[0]?.cor ?? null), qtd: totalLetras, preco: letra.preco, sobEncomenda: letra.sobEncomenda });
  } else if (base) {
    linhas.push({ codigo: base.codigo, nome: `${base.nome} · ${teclasN} ${teclasN === 1 ? "tecla" : "teclas"}`, cor: nomeCor(e.corBase), qtd: 1, preco: base.precoFixo + base.precoPorTecla * teclasN, sobEncomenda: base.sobEncomenda });
    // teclas iguais (mesmo modelo e cor) ficam juntas numa linha
    const grupos = new Map<string, { cap: KeycapMontador; cor: string | null; legendas: string[] }>();
    e.teclas.forEach((tc) => {
      const cap = m.keycaps.find((k) => k.id === tc.capId);
      if (!cap) return;
      const chave = `${cap.id}|${tc.cor}`;
      const g = grupos.get(chave) ?? { cap, cor: tc.cor, legendas: [] };
      if (cap.tipo === "letra" && tc.legenda) g.legendas.push(tc.legenda);
      else g.legendas.push("");
      grupos.set(chave, g);
    });
    grupos.forEach((g) => {
      const letras = g.legendas.filter(Boolean);
      linhas.push({ codigo: g.cap.codigo, nome: `${g.cap.nome}${letras.length ? ` “${letras.join(" ")}”` : ""}`, cor: nomeCor(g.cor), qtd: g.legendas.length, preco: g.cap.preco, sobEncomenda: g.cap.sobEncomenda });
    });
  }
  // Complementos: 1 por clicker (vezes a quantidade de nomes, se for lembrancinha)
  const porUnidade = nomes.length && base ? nomes.length : 1;
  m.complementos.forEach((c) => {
    const q = e.complementos[c.id] ?? 0;
    if (q > 0 && c.ativa) linhas.push({ codigo: c.codigo, nome: c.nome, cor: null, qtd: q * porUnidade, preco: c.preco, sobEncomenda: false });
  });

  const somaLinhas = linhas.reduce((s, l) => s + l.preco * l.qtd, 0);
  const qtd = nomes.length && base ? nomes.length : Math.max(1, e.quantidade ?? 1);
  const bruto = nomes.length && base ? somaLinhas : somaLinhas * qtd;
  const kit = m.kits.find((k) => k.id === e.kitId && k.ativo) ?? null;
  const pctQtd = descontoQtd(m, qtd);
  const pct = Math.max(kit?.desconto ?? 0, pctQtd); // kit e quantidade não somam: vale o maior
  const desconto = Math.round(bruto * pct) / 100;
  return {
    base, linhas, subtotal: bruto, desconto, pct, porQtd: pctQtd > 0 && pctQtd >= (kit?.desconto ?? 0),
    total: bruto - desconto, kit, qtd, nomes, teclas: teclasN, sobEncomenda: linhas.some((l) => l.sobEncomenda),
  };
}
