// =====================================================================
// 📄 PÁGINAS DA LOJA — o que dá para personalizar em cada página extra
// (painel → "📄 Páginas da loja"). Fica guardado em lojas.paginas
// (att 40 ma online store). Sem o SQL rodado, tudo usa o padrão abaixo.
// =====================================================================
export type Etapa = { e: string; t: string; d: string; foto?: string | null };
export type Duvida = { p: string; r: string };
export type LinkExtra = { rotulo: string; url: string };
export type PaginaSimples = { ativo: boolean; titulo: string; texto: string };

export type Paginas = {
  sobre: {
    titulo: string; subtitulo: string;
    fotos: string[]; // 📷 fotos da loja / da produção
    etapas: Etapa[]; // 🛠️ como é feito, passo a passo
    duvidas: Duvida[];
    mostrarProdutos: boolean; // 🛍️ alguns produtos em destaque no fim
  };
  presentePara: PaginaSimples;
  orcamento: PaginaSimples;
  indique: PaginaSimples;
  links: { texto: string; extras: LinkExtra[]; mostrarPresentes: boolean; mostrarOrcamento: boolean; mostrarIndique: boolean };
};

export const ETAPAS_PADRAO: Etapa[] = [
  { e: "💡", t: "A ideia", d: "Você escolhe um modelo da loja, manda uma foto/print do que quer ou o seu próprio arquivo 3D." },
  { e: "🖥️", t: "O modelo 3D", d: "Preparamos o arquivo no computador: tamanho, nome personalizado, encaixes e a melhor posição para imprimir." },
  { e: "🧵", t: "O material", d: "Usamos PLA, um plástico de origem vegetal (milho/cana), resistente e com cores vivas." },
  { e: "🖨️", t: "Impressão camada por camada", d: "A impressora derrete o filamento e desenha a peça em camadas finíssimas (0,2 mm). Uma peça pode levar de 30 minutos a muitas horas." },
  { e: "✂️", t: "Acabamento", d: "Tiramos suportes, conferimos encaixes, lixamos quando precisa e montamos as partes." },
  { e: "🔍", t: "Conferência", d: "Cada peça é testada e conferida antes de ir para a embalagem." },
  { e: "🎁", t: "Embalagem com carinho", d: "Embalamos com cuidado, com cartão de cuidados e um mimo quando dá 💜" },
  { e: "🚚", t: "Até você", d: "Retirada ou entrega — e você acompanha o andamento pelo link do pedido." },
];
export const DUVIDAS_PADRAO: Duvida[] = [
  { p: "Por que as peças têm linhas finas?", r: "São as camadas da impressão 3D — é a “digital” de uma peça feita assim, e não um defeito." },
  { p: "É resistente?", r: "Sim, para uso normal. Evite deixar no sol forte ou dentro do carro quente (o PLA amolece acima de ~55 °C)." },
  { p: "Posso pedir em outra cor ou tamanho?", r: "Na maioria das peças sim! Fale com a gente ou peça um orçamento." },
  { p: "Quanto tempo demora?", r: "Depende da peça e da fila de produção. O prazo aparece no produto e confirmamos no WhatsApp." },
];

export const PAGINAS_PADRAO: Paginas = {
  sobre: { titulo: "Sobre nós e como é feito", subtitulo: "Cada peça nasce de um fio de plástico, camada por camada. Conheça a gente e veja o caminho até chegar em você.", fotos: [], etapas: ETAPAS_PADRAO, duvidas: DUVIDAS_PADRAO, mostrarProdutos: true },
  presentePara: { ativo: true, titulo: "🎁 Presente para quem?", texto: "Escolha para quem é o presente e veja as ideias." },
  orcamento: { ativo: true, titulo: "📸 Orçamento por foto ou arquivo 3D", texto: "Viu algo no Pinterest, no Instagram ou tem o arquivo STL? Manda aqui que a gente imprime para você." },
  indique: { ativo: true, titulo: "🤝 Indique e ganhe", texto: "" },
  links: { texto: "", extras: [], mostrarPresentes: true, mostrarOrcamento: true, mostrarIndique: true },
};

export function lerPaginas(dados: unknown): Paginas {
  const d = (dados && typeof dados === "object" ? dados : {}) as Partial<Paginas>;
  return {
    sobre: { ...PAGINAS_PADRAO.sobre, ...(d.sobre ?? {}) },
    presentePara: { ...PAGINAS_PADRAO.presentePara, ...(d.presentePara ?? {}) },
    orcamento: { ...PAGINAS_PADRAO.orcamento, ...(d.orcamento ?? {}) },
    indique: { ...PAGINAS_PADRAO.indique, ...(d.indique ?? {}) },
    links: { ...PAGINAS_PADRAO.links, ...(d.links ?? {}) },
  };
}

