// =====================================================================
// 🖐️ MONTE SEU CLICKER (Vitra Clicks) — o que pode ser montado.
// Tudo fica guardado em lojas.montador (atualização 34) e é editado no
// painel → "🖐️ Monte seu clicker". Nada de código para mudar opções:
// acrescente bases, acessórios, cores e kits por lá.
// =====================================================================

export type FormaBase = "redondo" | "quadrado" | "coracao" | "pata" | "controle" | "estrela" | "nuvem";
export type TipoMontagem = "clicker" | "chaveiro";

export type CorMontador = { id: string; nome: string; hex: string; ativa: boolean };
export type BaseMontador = {
  id: string; codigo: string; nome: string; tipo: TipoMontagem; preco: number; forma: FormaBase;
  foto?: string | null; limite: number; // máximo de acessórios nesta base
  cores: string[]; // ids das cores possíveis (vazio = todas as ativas)
  letras: boolean; // aceita nome/letras?
  ativa: boolean; sobEncomenda: boolean; descricao?: string;
};
export type AcessorioMontador = {
  id: string; codigo: string; nome: string; preco: number; emoji: string; foto?: string | null;
  grupo: "simbolo" | "complemento"; // símbolo = vai em cima da base; complemento = argola, mosquetão...
  cores: string[]; // vazio = todas; ["-"] = sem escolha de cor
  ativa: boolean; sobEncomenda: boolean;
};
export type KitMontador = { id: string; nome: string; descricao: string; baseId: string; corBase?: string; acessorios: Record<string, number>; letras?: string; desconto: number; ativo: boolean; doMes?: boolean };
export type FotoGaleria = { id: string; foto: string; legenda: string; cliente: string; estrelas: number };
export type Montador = {
  ativo: boolean;
  titulo: string; subtitulo: string; marca: string;
  tipos: Record<TipoMontagem, boolean>;
  letras: { ativo: boolean; preco: number; max: number; rotulo: string };
  cores: CorMontador[];
  bases: BaseMontador[];
  acessorios: AcessorioMontador[];
  kits: KitMontador[];
  aviso: string; prazo: string;
  galeria: FotoGaleria[]; // 📸 montagens reais de clientes
  surpresa: { ativo: boolean; preco: number; descricao: string }; // 🎁 "Surpreenda-me"
  faixasQtd: { min: number; pct: number }[]; // 📦 preço por quantidade
  corDesejada: boolean; // 🎨 cliente pode pedir outra cor (confirmada no WhatsApp)
  lembrancinhas: boolean; // 🎉 vários nomes (escolas e festas)
  cuidados: string; // 🧸 texto do cartão de cuidados que vai no pacote
  cupomVolta: string; // 🎟️ cupom impresso no cartão de cuidados (para voltar a comprar)
};

export const FORMAS: { id: FormaBase; nome: string }[] = [
  { id: "redondo", nome: "⚪ Redondo / Pop" }, { id: "quadrado", nome: "⬜ Quadrado / Cubo" }, { id: "coracao", nome: "❤️ Coração" },
  { id: "pata", nome: "🐾 Pata" }, { id: "controle", nome: "🎮 Controle" }, { id: "estrela", nome: "⭐ Estrela" }, { id: "nuvem", nome: "☁️ Nuvem" },
];

export const novoId = () => Math.random().toString(36).slice(2, 9);

// Exemplo do projeto (PDF "Vitra Clicks"). Preços ilustrativos: mude no painel.
export const EXEMPLO: Montador = {
  ativo: false,
  titulo: "Monte seu clicker",
  subtitulo: "Escolha a peça, os acessórios e as cores. O valor aparece na hora!",
  marca: "Vitra Clicks",
  tipos: { clicker: true, chaveiro: true },
  letras: { ativo: true, preco: 1.5, max: 8, rotulo: "Letras / nome" },
  cores: [
    { id: "lilas", nome: "Lilás", hex: "#b79cf0", ativa: true }, { id: "rosa", nome: "Rosa", hex: "#ff9fc4", ativa: true },
    { id: "amarelo", nome: "Amarelo", hex: "#ffd45e", ativa: true }, { id: "verde", nome: "Verde-água", hex: "#8fe3c8", ativa: true },
    { id: "azul", nome: "Azul", hex: "#8ab8ff", ativa: true }, { id: "branco", nome: "Branco", hex: "#ffffff", ativa: true },
    { id: "preto", nome: "Preto", hex: "#2b2b2b", ativa: true }, { id: "roxo", nome: "Roxo", hex: "#6b3fd4", ativa: true },
  ],
  bases: [
    { id: "pop", codigo: "VC-CL-001", nome: "Pop Clicker", tipo: "clicker", preco: 12, forma: "redondo", limite: 6, cores: [], letras: true, ativa: true, sobEncomenda: false },
    { id: "cubo", codigo: "VC-CL-002", nome: "Cubo Clicker", tipo: "clicker", preco: 15, forma: "quadrado", limite: 6, cores: [], letras: true, ativa: true, sobEncomenda: false },
    { id: "pata", codigo: "VC-CL-003", nome: "Pata Clicker", tipo: "clicker", preco: 14, forma: "pata", limite: 6, cores: [], letras: false, ativa: true, sobEncomenda: false },
    { id: "controle", codigo: "VC-CL-004", nome: "Controle", tipo: "clicker", preco: 16, forma: "controle", limite: 6, cores: [], letras: false, ativa: true, sobEncomenda: false },
    { id: "ch-coracao", codigo: "VC-CH-001", nome: "Base Coração", tipo: "chaveiro", preco: 8, forma: "coracao", limite: 4, cores: [], letras: true, ativa: true, sobEncomenda: false },
    { id: "ch-nome", codigo: "VC-CH-002", nome: "Base Nome", tipo: "chaveiro", preco: 10, forma: "nuvem", limite: 4, cores: [], letras: true, ativa: true, sobEncomenda: false },
  ],
  acessorios: [
    { id: "coracao", codigo: "VC-AC-001", nome: "Coração", preco: 2, emoji: "❤️", grupo: "simbolo", cores: [], ativa: true, sobEncomenda: false },
    { id: "estrela", codigo: "VC-AC-002", nome: "Estrela", preco: 2, emoji: "⭐", grupo: "simbolo", cores: [], ativa: true, sobEncomenda: false },
    { id: "flor", codigo: "VC-AC-003", nome: "Flor", preco: 2.5, emoji: "🌸", grupo: "simbolo", cores: [], ativa: true, sobEncomenda: false },
    { id: "laco", codigo: "VC-AC-004", nome: "Laço", preco: 2.5, emoji: "🎀", grupo: "simbolo", cores: [], ativa: true, sobEncomenda: false },
    { id: "patinha", codigo: "VC-AC-005", nome: "Patinha", preco: 2, emoji: "🐾", grupo: "simbolo", cores: [], ativa: true, sobEncomenda: false },
    { id: "raio", codigo: "VC-AC-006", nome: "Raio", preco: 2, emoji: "⚡", grupo: "simbolo", cores: [], ativa: true, sobEncomenda: false },
    { id: "argola", codigo: "VC-CP-001", nome: "Argola", preco: 2, emoji: "⭕", grupo: "complemento", cores: ["-"], ativa: true, sobEncomenda: false },
    { id: "mosquetao", codigo: "VC-CP-002", nome: "Mosquetão", preco: 3, emoji: "🔗", grupo: "complemento", cores: ["-"], ativa: true, sobEncomenda: false },
  ],
  kits: [
    { id: "fofurinha", nome: "Kit Fofurinha", descricao: "Pata + coração, laço e flor", baseId: "pata", corBase: "rosa", acessorios: { coracao: 1, laco: 1, flor: 1 }, desconto: 10, ativo: true, doMes: true },
    { id: "gamer", nome: "Kit Gamer", descricao: "Controle + raio e estrela", baseId: "controle", corBase: "roxo", acessorios: { raio: 1, estrela: 1 }, desconto: 10, ativo: true },
    { id: "nome", nome: "Kit Meu Nome", descricao: "Base nome + mosquetão", baseId: "ch-nome", corBase: "lilas", acessorios: { mosquetao: 1 }, letras: "ANA", desconto: 10, ativo: true },
  ],
  aviso: "Contém peças pequenas. Não indicado para menores de 3 anos.",
  prazo: "Produzido sob encomenda · prazo confirmado no WhatsApp",
  galeria: [],
  surpresa: { ativo: true, preco: 12, descricao: "A gente monta um clicker surpresa pra você (pode ter seu nome!) e você paga menos 🎁" },
  faixasQtd: [{ min: 5, pct: 10 }, { min: 10, pct: 15 }, { min: 20, pct: 20 }],
  corDesejada: true,
  lembrancinhas: true,
  cuidados: "Não deixe no sol forte nem dentro do carro quente. Limpe com pano úmido. Contém peças pequenas: não indicado para menores de 3 anos. Clique à vontade! 💜",
  cupomVolta: "VOLTEI",
};

// Junta o que veio do banco com o padrão (campos novos nunca quebram)
export function lerMontador(dados: unknown): Montador | null {
  if (!dados || typeof dados !== "object") return null;
  const d = dados as Partial<Montador>;
  return {
    ...EXEMPLO, ...d,
    tipos: { ...EXEMPLO.tipos, ...(d.tipos ?? {}) },
    letras: { ...EXEMPLO.letras, ...(d.letras ?? {}) },
    cores: d.cores ?? [], bases: d.bases ?? [], acessorios: d.acessorios ?? [], kits: d.kits ?? [],
    galeria: d.galeria ?? [], surpresa: { ...EXEMPLO.surpresa, ...(d.surpresa ?? {}) },
    faixasQtd: d.faixasQtd ?? EXEMPLO.faixasQtd,
  };
}

export const coresDaPeca = (m: Montador, ids: string[]) => {
  const ativas = m.cores.filter((c) => c.ativa);
  if (ids.includes("-")) return [];
  return ids.length ? ativas.filter((c) => ids.includes(c.id)) : ativas;
};

// O que o cliente escolheu
export type Escolha = {
  baseId: string | null; corBase: string | null;
  acessorios: Record<string, { qtd: number; cor: string | null }>;
  letras: string; corLetras: string | null;
  kitId: string | null;
  quantidade?: number; // unidades iguais
  nomes?: string[]; // 🎉 lembrancinhas: um nome por unidade
  corDesejada?: string; // 🎨 "quero rosa bebê ou lilás"
};

// 📦 Desconto pela quantidade (a maior faixa alcançada)
export const descontoQtd = (m: Montador, qtd: number) => [...m.faixasQtd].sort((a, b) => b.min - a.min).find((f) => qtd >= f.min)?.pct ?? 0;

export function orcamento(m: Montador, e: Escolha) {
  const base = m.bases.find((b) => b.id === e.baseId) ?? null;
  const linhas: { codigo: string; nome: string; cor: string | null; qtd: number; preco: number; sobEncomenda: boolean }[] = [];
  const nomeCor = (id: string | null) => m.cores.find((c) => c.id === id)?.nome ?? null;
  if (base) linhas.push({ codigo: base.codigo, nome: base.nome, cor: nomeCor(e.corBase), qtd: 1, preco: base.preco, sobEncomenda: base.sobEncomenda });
  m.acessorios.forEach((a) => {
    const q = e.acessorios[a.id]?.qtd ?? 0;
    if (q > 0) linhas.push({ codigo: a.codigo, nome: a.nome, cor: nomeCor(e.acessorios[a.id]?.cor ?? null), qtd: q, preco: a.preco, sobEncomenda: a.sobEncomenda });
  });
  const nomes = (e.nomes ?? []).map((n) => n.trim()).filter(Boolean);
  const comLetras = base?.letras && m.letras.ativo;
  // Preço de UMA unidade (sem letras)
  const unidade = linhas.reduce((s, l) => s + l.preco * l.qtd, 0);
  const qtd = nomes.length && comLetras ? nomes.length : Math.max(1, e.quantidade ?? 1);
  const letrasUma = e.letras.replace(/\s+/g, "").length;
  const totalLetras = comLetras ? (nomes.length ? nomes.reduce((s, n) => s + n.replace(/\s+/g, "").length, 0) : letrasUma * qtd) : 0;
  if (comLetras && !nomes.length && letrasUma) linhas.push({ codigo: "VC-LT", nome: `${m.letras.rotulo} “${e.letras.trim()}”`, cor: nomeCor(e.corLetras), qtd: letrasUma, preco: m.letras.preco, sobEncomenda: false });
  if (comLetras && nomes.length) linhas.push({ codigo: "VC-LT", nome: `Nomes (${nomes.length}): ${nomes.join(", ")}`, cor: nomeCor(e.corLetras), qtd: totalLetras, preco: m.letras.preco, sobEncomenda: false });
  const bruto = unidade * qtd + totalLetras * m.letras.preco;
  const kit = m.kits.find((k) => k.id === e.kitId && k.ativo) ?? null;
  const pct = Math.max(kit?.desconto ?? 0, descontoQtd(m, qtd)); // kit e quantidade não somam: vale o maior
  const desconto = Math.round(bruto * pct) / 100;
  const pecas = linhas.reduce((s, l) => s + l.qtd, 0);
  const qtdAcessorios = m.acessorios.filter((a) => a.grupo === "simbolo").reduce((s, a) => s + (e.acessorios[a.id]?.qtd ?? 0), 0);
  return { base, linhas, subtotal: bruto, desconto, pct, porQtd: !!descontoQtd(m, qtd) && descontoQtd(m, qtd) >= (kit?.desconto ?? 0), total: bruto - desconto, kit, pecas, qtdAcessorios, qtd, nomes, sobEncomenda: linhas.some((l) => l.sobEncomenda) };
}
