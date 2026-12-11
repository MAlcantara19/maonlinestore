// =====================================================================
// 📄 PÁGINAS DA LOJA — o que dá para personalizar em cada página extra
// (painel → "📄 Páginas da loja"). Fica guardado em lojas.paginas
// (att 40 ma online store). Sem o SQL rodado, tudo usa o padrão abaixo.
// =====================================================================
export type Etapa = { e: string; t: string; d: string; foto?: string | null };
export type Duvida = { p: string; r: string };
export type LinkExtra = { rotulo: string; url: string };
export type PaginaSimples = { ativo: boolean; titulo: string; texto: string };
export type DuvidaFaq = Duvida & { grupo: string };

// ⏳ Prazos, taxas e entrega: aparecem no carrinho, nas perguntas frequentes e no pedido
export type Urgencia = {
  ativo: boolean;
  tipo: "pct" | "valor"; // % do pedido ou valor fixo
  valor: number;
  minimo: number; // taxa mínima (quando for %)
  texto: string;
};
export type Politicas = {
  producao: string; // prazo de produção
  entrega: string; // prazos de entrega
  frete: string; // condições de frete
  retirada: string; // retirada
  pagamento: string;
  urgencia: Urgencia;
};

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
  politicas: Politicas;
  faq: { ativo: boolean; titulo: string; duvidas: DuvidaFaq[] };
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

// Padrão SEM números: cada loja preenche os seus prazos e a sua taxa no painel
export const POLITICAS_PADRAO: Politicas = {
  producao: "Cada peça é feita sob encomenda, depois que o pedido é confirmado. O prazo aparece em cada produto e é confirmado no WhatsApp. Em datas comemorativas e pedidos grandes, pode levar mais: a gente sempre avisa antes.",
  entrega: "Depois de pronta: retirada combinada, entrega na cidade ou envio para outras cidades (o prazo da transportadora começa a contar depois da postagem).",
  frete: "O frete é calculado pelo CEP aqui no site e confirmado no WhatsApp antes do pagamento. Quando a loja tem frete grátis acima de um valor, o carrinho mostra quanto falta.",
  retirada: "A retirada não tem custo. Combinamos o dia e o horário pelo WhatsApp quando o pedido ficar pronto.",
  pagamento: "Pix, cartão ou dinheiro. Para peças personalizadas pode ser pedido um sinal para começar a produção.",
  urgencia: {
    ativo: true, tipo: "pct", valor: 0, minimo: 0,
    texto: "Precisa para antes do prazo normal? Marque “É urgente”. A urgência depende da nossa fila de produção e pode ter uma taxa: primeiro vemos se dá para encaixar e só então confirmamos o valor. Você decide se quer.",
  },
};
export const FAQ_PADRAO: DuvidaFaq[] = [
  { grupo: "🛒 Pedidos e pagamento", p: "Como faço um pedido?", r: "Coloque os itens na sacola e toque em “Finalizar pedido”. O WhatsApp abre com tudo escrito e a gente confirma valores, prazo e pagamento por lá." },
  { grupo: "🛒 Pedidos e pagamento", p: "Como acompanho o meu pedido?", r: "Quando você envia o pedido, ele ganha um código e um link de acompanhamento. Por ele você vê cada etapa: confirmado, produzindo, pronto e entregue." },
  { grupo: "🛒 Pedidos e pagamento", p: "Posso pedir algo que não está no site?", r: "Pode! Mande uma foto, um print ou o seu arquivo 3D em “Orçamento por foto” que a gente responde com o valor." },
  { grupo: "🎨 Personalização", p: "Posso escolher as cores e colocar nome?", r: "Na maioria das peças, sim. As opções aparecem no produto e, se quiser algo diferente, é só pedir na conversa." },
  { grupo: "🎨 Personalização", p: "Como funciona o “Monte seu clicker”?", r: "Você escolhe o tipo (teclas, texto ou desenho), as cores, as letras ou símbolos e o acabamento. A prévia e o preço mudam na hora, e a ficha completa vai junto no pedido." },
  { grupo: "🧼 Cuidados", p: "Por que as peças têm linhas finas?", r: "São as camadas da impressão 3D: é a “digital” de uma peça feita assim, e não um defeito." },
  { grupo: "🧼 Cuidados", p: "É resistente?", r: "Sim, para uso normal. Evite deixar no sol forte ou dentro do carro quente (o PLA amolece acima de ~55 °C)." },
];

export const PAGINAS_PADRAO: Paginas = {
  sobre: { titulo: "Sobre nós e como é feito", subtitulo: "Cada peça nasce de um fio de plástico, camada por camada. Conheça a gente e veja o caminho até chegar em você.", fotos: [], etapas: ETAPAS_PADRAO, duvidas: DUVIDAS_PADRAO, mostrarProdutos: true },
  presentePara: { ativo: true, titulo: "🎁 Presente para quem?", texto: "Escolha para quem é o presente e veja as ideias." },
  orcamento: { ativo: true, titulo: "📸 Orçamento por foto ou arquivo 3D", texto: "Viu algo no Pinterest, no Instagram ou tem o arquivo STL? Manda aqui que a gente imprime para você." },
  indique: { ativo: true, titulo: "🤝 Indique e ganhe", texto: "" },
  links: { texto: "", extras: [], mostrarPresentes: true, mostrarOrcamento: true, mostrarIndique: true },
  politicas: POLITICAS_PADRAO,
  faq: { ativo: true, titulo: "❓ Perguntas frequentes", duvidas: FAQ_PADRAO },
};

export function lerPaginas(dados: unknown): Paginas {
  const d = (dados && typeof dados === "object" ? dados : {}) as Partial<Paginas>;
  return {
    sobre: { ...PAGINAS_PADRAO.sobre, ...(d.sobre ?? {}) },
    presentePara: { ...PAGINAS_PADRAO.presentePara, ...(d.presentePara ?? {}) },
    orcamento: { ...PAGINAS_PADRAO.orcamento, ...(d.orcamento ?? {}) },
    indique: { ...PAGINAS_PADRAO.indique, ...(d.indique ?? {}) },
    links: { ...PAGINAS_PADRAO.links, ...(d.links ?? {}) },
    politicas: { ...POLITICAS_PADRAO, ...(d.politicas ?? {}), urgencia: { ...POLITICAS_PADRAO.urgencia, ...(d.politicas?.urgencia ?? {}) } },
    faq: { ...PAGINAS_PADRAO.faq, ...(d.faq ?? {}), duvidas: Array.isArray(d.faq?.duvidas) ? d.faq.duvidas : FAQ_PADRAO },
  };
}

// ⚡ Taxa de urgência sobre o valor do pedido (0 se a loja não cobra)
export function taxaUrgencia(u: Urgencia, valor: number): number {
  if (!u.ativo || !u.valor) return 0;
  const t = u.tipo === "valor" ? u.valor : Math.max(u.minimo || 0, (valor * u.valor) / 100);
  return Math.round(t * 100) / 100;
}
export const textoTaxaUrgencia = (u: Urgencia) =>
  !u.ativo || !u.valor ? "" : u.tipo === "valor" ? `R$ ${u.valor.toFixed(2).replace(".", ",")}` : `${u.valor}% do pedido${u.minimo ? ` (mínimo R$ ${u.minimo.toFixed(2).replace(".", ",")})` : ""}`;

// As perguntas que saem das regras da loja (aparecem primeiro nas perguntas frequentes)
export function duvidasDasPoliticas(p: Politicas): DuvidaFaq[] {
  const g = "⏳ Prazos, entrega e taxas";
  return [
    p.producao && { grupo: g, p: "Quanto tempo leva para ficar pronto?", r: p.producao },
    p.urgencia.ativo && { grupo: g, p: "Tenho pressa. Vocês fazem pedido urgente?", r: `${p.urgencia.texto}${textoTaxaUrgencia(p.urgencia) ? ` Taxa de urgência: ${textoTaxaUrgencia(p.urgencia)}.` : ""}` },
    p.entrega && { grupo: g, p: "Como e quando eu recebo?", r: p.entrega },
    p.frete && { grupo: g, p: "Como funciona o frete?", r: p.frete },
    p.retirada && { grupo: g, p: "Posso retirar?", r: p.retirada },
    p.pagamento && { grupo: "🛒 Pedidos e pagamento", p: "Quais as formas de pagamento?", r: p.pagamento },
  ].filter(Boolean) as DuvidaFaq[];
}

