// =====================================================================
// 📲 CONTEÚDO PARA STORIES / REELS — as "trends" prontas e o desenho
// de cada cena (a mesma cena vira imagem ou vídeo).
//   Cenas: capa → um produto por vez (passando as fotos) → "tudo junto"
//          com os preços → chamada final (@ da loja e link).
// Personalizável: cores, fonte, enfeites, moldura das fotos, estilo do
// preço (pílula, etiqueta, nota, selo), foto própria na capa, logo da
// loja, selo da MA Online Store num cantinho e um selo de texto.
// Para criar uma ideia nova: copie uma da lista IDEIAS e mude os textos.
// =====================================================================
import { corDeLeitura, desenharFundo, fotoCobrindo, quebrarTexto, retanguloRedondo, type Tema } from "@/lib/catalogo";

export type Origem = "todos" | "destaques" | "promocoes" | "novos" | "vendidos" | "estoque" | `col:${string}`;
export type Ordem = "aleatorio" | "menor" | "maior" | "vendidos" | "novos";
export type Modo = "normal" | "adivinha" | "esteouaquele" | "montecomigo" | "antesdepois";
export type EstiloPreco = "pilula" | "etiqueta" | "nota" | "selo";
export type Moldura = "arredondada" | "polaroid" | "circulo" | "sem";
export type Canto = "nenhum" | "se" | "sd" | "ie" | "id"; // superior esq./dir., inferior esq./dir.

export type Ideia = {
  id: string; emoji: string; nome: string; dica: string; grupo: "Preço" | "Natal e fim de ano" | "Datas do ano" | "Engajamento" | "Loja";
  alvo?: [number, number]; // data para o {dias} (mês, dia). Sem: Natal
  titulo: string; // aceita {valor} {loja} {qtd} {dias}
  frase: string; final: string;
  ate?: number | null; // preço máximo (trend "o que dá pra comprar com R$ 10")
  nota?: boolean; // desenha a nota de dinheiro na capa
  origem?: Origem; ordem?: Ordem; modo?: Modo; tema?: string; preco?: boolean; qtd?: number; ranking?: boolean;
  colecaoComNome?: RegExp; // tenta achar uma coleção com esse nome (ex.: Natal)
  legendas?: string[]; // legenda sugerida para cada produto (ex.: "Pra amiga gamer")
};

export const IDEIAS: Ideia[] = [
  // ---------------- Preço ----------------
  { id: "ate", grupo: "Preço", emoji: "💸", nome: "O que dá pra comprar com R$ X", dica: "A trend da nota na mão", titulo: "O que dá pra comprar com R${valor}?", frase: "na {loja} 👀", final: "Qual você levaria? 💬", ate: 10, nota: true, ordem: "aleatorio", tema: "candy", preco: true },
  { id: "amigo-secreto", grupo: "Preço", emoji: "🎁", nome: "Amigo secreto até R$ X", dica: "Salva-vidas do amigo secreto", titulo: "Amigo secreto até R${valor}", frase: "Sem erro e sem estourar o valor 😉", final: "Manda pra quem tirou você! 👀", ate: 30, ordem: "menor", tema: "natal-verde", preco: true },
  { id: "kit", grupo: "Preço", emoji: "🧺", nome: "Kit presente (soma tudo)", dica: "Monta um kit e mostra o total", titulo: "Kit presente completo", frase: "Tudo isso junto? Sim! 😍", final: "Quer o kit? Chama no WhatsApp 📲", ordem: "aleatorio", tema: "maes", preco: true, qtd: 3 },
  { id: "barato-caro", grupo: "Preço", emoji: "📈", nome: "Do mais barato ao mais caro", dica: "Escadinha de preços", titulo: "Do mais em conta ao mais caprichado", frase: "Tem pra todo bolso 💜", final: "Qual cabe no seu? 💬", ordem: "menor", tema: "pastel", preco: true },
  // ---------------- Natal e fim de ano ----------------
  { id: "natal-falta", grupo: "Natal e fim de ano", emoji: "🎄", nome: "O que falta no seu Natal?", dica: "Pergunta + produtos de Natal", titulo: "O que falta no seu Natal?", frase: "A gente separou umas ideias 🎁", final: "Garanta antes que acabe! 🎄", colecaoComNome: /natal/i, ordem: "aleatorio", tema: "natal", preco: true },
  { id: "natal-presentes", grupo: "Natal e fim de ano", emoji: "🎅", nome: "Presentes de Natal até R$ X", dica: "Lista por faixa de preço", titulo: "Presentes de Natal até R${valor}", frase: "Pra ninguém ficar sem 🎅", final: "Peça já pelo WhatsApp! 📲", ate: 50, colecaoComNome: /natal/i, ordem: "menor", tema: "natal-dourado", preco: true },
  { id: "faltam-dias", grupo: "Natal e fim de ano", emoji: "⏳", nome: "Faltam X dias pro Natal", dica: "Contagem regressiva com urgência", titulo: "Faltam {dias} dias pro Natal!", frase: "E o seu presente, já garantiu? 🎁", final: "Corre que dá tempo! ⏳", colecaoComNome: /natal/i, ordem: "aleatorio", tema: "natal", preco: true },
  { id: "fim-de-ano", grupo: "Natal e fim de ano", emoji: "🥂", nome: "O que falta no seu fim de ano?", dica: "Réveillon e férias", titulo: "O que falta no seu fim de ano?", frase: "Pra fechar o ano com estilo ✨", final: "Corre que ainda dá tempo! ⏳", ordem: "aleatorio", tema: "ano-novo", preco: true },
  { id: "cada-pessoa", grupo: "Natal e fim de ano", emoji: "👨‍👩‍👧", nome: "Um presente pra cada pessoa", dica: "\"Pra amiga gamer\", \"pra mãe\"... (edite as legendas)", titulo: "Um presente pra cada pessoa da sua lista", frase: "Anota aí 📝", final: "Marca quem precisa ver isso! 👇", ordem: "aleatorio", tema: "natal-dourado", preco: true, legendas: ["Pra mãe 💐", "Pra amiga gamer 🎮", "Pro pai 💙", "Pra criançada 🧸", "Pra quem tem tudo ✨", "Pro amigo secreto 🎁", "Pra vó 💜", "Pro namorado(a) 💘"] },
  // ---------------- Datas do ano (aparecem no planejamento do mês) ----------------
  { id: "ano-novo-setup", grupo: "Datas do ano", emoji: "🎆", nome: "Ano novo, setup novo", dica: "Janeiro: organizar e decorar", titulo: "Ano novo, setup novo ✨", frase: "Pra começar o ano organizado (e bonito)", final: "Qual vai pro seu cantinho? 💬", colecaoComNome: /organiz|escrit[óo]rio|mesa|setup|decora/i, ordem: "aleatorio", tema: "ano-novo", preco: true },
  { id: "verao-praia", grupo: "Datas do ano", emoji: "🏖️", nome: "Verão e praia", dica: "Itens de praia, piscina e férias", titulo: "Kit verão da {loja} 🏖️", frase: "Pra levar pra praia, piscina e viagem ☀️", final: "Qual vai na sua mala? 🧳", colecaoComNome: /praia|ver[ãa]o|piscina|f[ée]rias|viagem/i, ordem: "aleatorio", tema: "tropical", preco: true },
  { id: "volta-aulas", grupo: "Datas do ano", emoji: "🎒", nome: "Volta às aulas", dica: "Material personalizado com nome", titulo: "Volta às aulas com estilo 🎒", frase: "Com o nome da criança, ninguém perde 😉", final: "Encomende com o nome! ✍️", colecaoComNome: /escola|aula|material|estudo|lápis|lapis/i, ordem: "menor", tema: "crianca", preco: true },
  { id: "carnaval", grupo: "Datas do ano", emoji: "🎭", nome: "Carnaval", dica: "Acessórios e lembrancinhas de bloco", titulo: "O bloquinho tá chegando! 🎭", frase: "Acessórios que só a impressão 3D faz", final: "Garante o seu antes da folia! 🎉", colecaoComNome: /carnaval|folia|bloco/i, ordem: "aleatorio", tema: "candy", preco: true },
  { id: "dia-mulher", grupo: "Datas do ano", emoji: "💐", nome: "Dia da Mulher (8/3)", dica: "Homenagem + presentes", titulo: "Faltam {dias} dias pro Dia da Mulher 💐", frase: "Pra celebrar as mulheres da sua vida", final: "Marque uma mulher incrível 👇", alvo: [3, 8], colecaoComNome: /mulher|m[ãa]e|feminin/i, ordem: "aleatorio", tema: "maes", preco: true },
  { id: "pascoa", grupo: "Datas do ano", emoji: "🐰", nome: "Páscoa", dica: "Porta-ovos, coelhos, lembrancinhas", titulo: "Páscoa criativa 🐰", frase: "Além do chocolate: um mimo que fica", final: "Encomende a sua! 🥚", colecaoComNome: /p[áa]scoa|coelh/i, ordem: "aleatorio", tema: "pascoa", preco: true },
  { id: "dia-maes", grupo: "Datas do ano", emoji: "🌷", nome: "Dia das Mães", dica: "2º domingo de maio", titulo: "Pra mãe, com carinho 🌷", frase: "Presentes que ela vai guardar pra sempre", final: "Encomende com antecedência! ⏳", colecaoComNome: /m[ãa]e/i, ordem: "aleatorio", tema: "maes", preco: true },
  { id: "namorados", grupo: "Datas do ano", emoji: "💘", nome: "Dia dos Namorados (12/6)", dica: "Contagem + presentes a dois", titulo: "Faltam {dias} dias pro Dia dos Namorados 💘", frase: "Presente diferente, feito pra vocês", final: "Marca o mozão 👀", alvo: [6, 12], colecaoComNome: /namorad|casal|amor/i, ordem: "aleatorio", tema: "casamento", preco: true },
  { id: "junina", grupo: "Datas do ano", emoji: "🌽", nome: "Festa junina", dica: "Lembrancinhas e decoração do arraiá", titulo: "Arraiá da {loja} 🌽", frase: "Lembrancinhas e enfeites pro seu São João", final: "Bora pro arraiá? 🎉", colecaoComNome: /junin|arrai|s[ãa]o jo[ãa]o/i, ordem: "menor", tema: "pastel", preco: true },
  { id: "ferias", grupo: "Datas do ano", emoji: "🧸", nome: "Férias sem tédio", dica: "Julho: brinquedos e fidgets", titulo: "Férias sem tédio 🧸", frase: "Brinquedos e clickers pra criançada", final: "Qual a criançada ia amar? 💬", colecaoComNome: /brinquedo|crian[çc]a|fidget|clicker/i, ordem: "aleatorio", tema: "crianca", preco: true },
  { id: "dia-avos", grupo: "Datas do ano", emoji: "👵", nome: "Dia dos Avós (26/7)", dica: "Homenagem aos avós", titulo: "Faltam {dias} dias pro Dia dos Avós 👵👴", frase: "Um mimo pra quem mima a gente", final: "Marque seus avós 💜", alvo: [7, 26], ordem: "aleatorio", tema: "pastel", preco: true },
  { id: "dia-pais", grupo: "Datas do ano", emoji: "👔", nome: "Dia dos Pais", dica: "2º domingo de agosto", titulo: "Pro melhor pai do mundo 💙", frase: "Presentes criativos que ele vai usar", final: "Encomende já! ⏳", colecaoComNome: /pai/i, ordem: "aleatorio", tema: "pais", preco: true },
  { id: "primavera", grupo: "Datas do ano", emoji: "🌸", nome: "Primavera", dica: "Setembro: flores e vasos", titulo: "Chegou a primavera 🌸", frase: "Vasos, flores e cor pra sua casa", final: "Qual combina com você? 💬", colecaoComNome: /flor|vaso|planta|primavera|jardim/i, ordem: "aleatorio", tema: "pastel", preco: true },
  { id: "dia-criancas", grupo: "Datas do ano", emoji: "🎈", nome: "Dia das Crianças (12/10)", dica: "Contagem + brinquedos", titulo: "Faltam {dias} dias pro Dia das Crianças 🎈", frase: "Brinquedos que nenhuma loja tem", final: "Marque quem tem criança em casa 👇", alvo: [10, 12], colecaoComNome: /crian[çc]a|brinquedo|fidget|clicker/i, ordem: "menor", tema: "crianca", preco: true },
  { id: "professores", grupo: "Datas do ano", emoji: "🍎", nome: "Dia dos Professores (15/10)", dica: "Lembrancinhas para a escola", titulo: "Obrigado, professor(a)! 🍎", frase: "Lembrancinhas com o nome de quem ensina", final: "Encomende pra turma toda! ✍️", alvo: [10, 15], colecaoComNome: /professor|escola/i, ordem: "menor", tema: "pastel", preco: true },
  { id: "halloween", grupo: "Datas do ano", emoji: "🎃", nome: "Halloween (31/10)", dica: "Abóboras, morcegos e caveiras", titulo: "Doces ou travessuras? 🎃", frase: "Decoração assustadoramente fofa", final: "Qual você levaria? 👻", alvo: [10, 31], colecaoComNome: /halloween|ab[óo]bora|bruxa/i, ordem: "aleatorio", tema: "halloween", preco: true },
  { id: "black-friday", grupo: "Datas do ano", emoji: "🖤", nome: "Black Friday", dica: "Só os produtos em promoção", titulo: "Black Friday na {loja} 🖤", frase: "Os preços mais baixos do ano", final: "Corre que acaba! ⚡", origem: "promocoes", ordem: "menor", tema: "black", preco: true },
  // ---------------- Engajamento ----------------
  { id: "adivinha", grupo: "Engajamento", emoji: "🤔", nome: "Adivinha o preço", dica: "A pessoa chuta e depois você revela", titulo: "Adivinha o preço? 🤔", frase: "Responde antes de ver! 👇", final: "Quantas você acertou? 💬", modo: "adivinha", ordem: "aleatorio", tema: "candy", preco: true, qtd: 4 },
  { id: "esteouaquele", grupo: "Engajamento", emoji: "⚖️", nome: "Este ou aquele?", dica: "Use com a enquete do Instagram", titulo: "Este ou aquele?", frase: "Vota aí! 👇", final: "Conta qual escolheu! 💬", modo: "esteouaquele", ordem: "aleatorio", tema: "minimal", preco: false, qtd: 6 },
  { id: "marque", grupo: "Engajamento", emoji: "📣", nome: "Marque quem precisa disso", dica: "Gera compartilhamento", titulo: "Marque alguém que precisa disso 👇", frase: "Indireta? Talvez 😅", final: "Marca nos comentários! 💬", ordem: "aleatorio", tema: "tropical", preco: false },
  { id: "monte-comigo", grupo: "Engajamento", emoji: "🧺", nome: "Monte comigo", dica: "Vai juntando peça por peça e somando o total", titulo: "Monte comigo um kit de presente 🧺", frase: "Peça por peça…", final: "Quer esse kit? Chama no WhatsApp 📲", modo: "montecomigo", ordem: "menor", tema: "candy", preco: true, qtd: 4 },
  { id: "antes-depois", grupo: "Engajamento", emoji: "✨", nome: "Antes e depois", dica: "2ª foto do produto = ANTES (sem foto: \"um fio de filamento\")", titulo: "De um fio de plástico… a isso 😍", frase: "Antes e depois da impressão 3D", final: "Quer uma feita pra você? 📲", modo: "antesdepois", ordem: "aleatorio", tema: "premium", preco: false, qtd: 3 },
  { id: "pov", grupo: "Engajamento", emoji: "🎬", nome: "POV", dica: "Trend 'POV:' com texto livre", titulo: "POV: você achou a loja perfeita pra presentear", frase: "e não sabe qual escolher 😅", final: "Me ajuda a escolher? 💬", ordem: "aleatorio", tema: "loja", preco: false },
  { id: "ranking", grupo: "Engajamento", emoji: "🏆", nome: "Ranking: do 5º ao 1º", dica: "Suspense até o campeão", titulo: "Nosso top {qtd} 🏆", frase: "Do último ao 1º lugar…", final: "Concorda com o 1º lugar? 💬", origem: "vendidos", ordem: "vendidos", tema: "premium", preco: true, ranking: true },
  // ---------------- Loja ----------------
  { id: "vendidos", grupo: "Loja", emoji: "🔥", nome: "Top mais vendidos", dica: "Os campeões de venda", titulo: "Top {qtd} mais vendidos", frase: "Os queridinhos da {loja} 🔥", final: "Qual é o seu favorito? 💬", origem: "vendidos", ordem: "vendidos", tema: "premium", preco: true },
  { id: "novidades", grupo: "Loja", emoji: "🆕", nome: "Novidades da semana", dica: "Os cadastrados mais recentes", titulo: "Chegou novidade! 🆕", frase: "Fresquinho na {loja}", final: "Vem conferir! 👀", origem: "novos", ordem: "novos", tema: "pastel", preco: true },
  { id: "achadinhos", grupo: "Loja", emoji: "🛍️", nome: "Achadinhos", dica: "Sorteados, estilo achadinhos", titulo: "Achadinhos da {loja} 🛍️", frase: "Salva pra não esquecer 📌", final: "Link na bio! 🔗", ordem: "aleatorio", tema: "tropical", preco: true },
  { id: "ultimas", grupo: "Loja", emoji: "🚨", nome: "Últimas unidades", dica: "Urgência: o que tem em estoque", titulo: "Últimas unidades! 🚨", frase: "Pronta entrega — depois, só por encomenda", final: "Garante o seu agora! ⚡", origem: "estoque", ordem: "aleatorio", tema: "black", preco: true },
  { id: "bastidores", grupo: "Loja", emoji: "🛠️", nome: "Da impressora pra sua casa", dica: "Bastidores da impressão 3D", titulo: "Da impressora 3D pra sua casa 🛠️", frase: "Cada peça feita camada por camada 💜", final: "Quer uma feita pra você? 📲", ordem: "aleatorio", tema: "premium", preco: false },
  { id: "quem-tem-tudo", grupo: "Loja", emoji: "🎀", nome: "Presente pra quem tem tudo", dica: "Itens diferentes/personalizados", titulo: "Presente pra quem tem tudo", frase: "Diferente de tudo que já ganhou ✨", final: "A gente personaliza pra você 💜", origem: "destaques", ordem: "aleatorio", tema: "maes", preco: false },
  { id: "vitra-clicks", grupo: "Loja", emoji: "🖐️", nome: "Vitra Clicks", dica: "Divulgar o Monte seu clicker", titulo: "Clique, monte, ame 💜", frase: "Monte o seu clicker do seu jeito", final: "Monte o seu: link na bio 🖐️", ordem: "aleatorio", tema: "candy", preco: true },
  { id: "livre", grupo: "Loja", emoji: "✍️", nome: "Do meu jeito", dica: "Você escreve tudo", titulo: "Escreva seu título", frase: "", final: "Peça pelo WhatsApp 📲", ordem: "aleatorio", tema: "loja", preco: true },
];

// Dias até uma data (Natal = 25/12)
export function diasAte(mes: number, dia: number, hoje = new Date()) {
  const zero = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const alvo = new Date(hoje.getFullYear(), mes - 1, dia);
  if (alvo < zero) alvo.setFullYear(alvo.getFullYear() + 1);
  return Math.round((alvo.getTime() - zero.getTime()) / 86400000);
}
export const textoIdeia = (t: string, v: { valor?: number | null; loja: string; qtd: number; alvo?: [number, number] }) =>
  t.replace("{valor}", String(v.valor ?? "")).replace("{loja}", v.loja).replace("{qtd}", String(v.qtd)).replace("{dias}", String(diasAte(...(v.alvo ?? [12, 25]))));

// ---------------------------------------------------------------------
// 🗓️ PLANEJAMENTO DO MÊS: datas, ideias de PRODUTOS para lançar e posts
// prontos de cada mês (aparece no topo do "Marketing e Stories").
// ---------------------------------------------------------------------
export type Mes = { nome: string; emoji: string; datas: string[]; produtos: string[]; ideias: string[] };
export const MESES: Mes[] = [
  { nome: "Janeiro", emoji: "🏖️", datas: ["1/1 Ano Novo", "Férias de verão", "Fim do mês: volta às aulas"], produtos: ["Porta-copos e bandejas de praia", "Prendedor de canga / toalha", "Organizadores de mesa e gaveta", "Etiquetas e porta-lápis com nome", "Suporte de celular para a areia", "Chaveiros de verão (sol, concha, picolé)"], ideias: ["verao-praia", "ano-novo-setup", "volta-aulas", "achadinhos"] },
  { nome: "Fevereiro", emoji: "🎭", datas: ["Volta às aulas", "Carnaval"], produtos: ["Material escolar com nome (régua, marcador)", "Tag de mochila personalizada", "Acessórios de carnaval (tiaras, brincos leves)", "Porta-glitter", "Lembrancinhas de bloco"], ideias: ["volta-aulas", "carnaval", "adivinha", "novidades"] },
  { nome: "Março", emoji: "💐", datas: ["8/3 Dia da Mulher", "Começo do outono"], produtos: ["Vasinhos e porta-joias", "Chaveiro com frase/nome", "Luminária com nome", "Porta-retrato"], ideias: ["dia-mulher", "marque", "esteouaquele", "vendidos"] },
  { nome: "Abril", emoji: "🐰", datas: ["Páscoa (data muda todo ano)", "21/4 Tiradentes"], produtos: ["Porta-ovos e cestinhas", "Coelhinhos e lembrancinhas", "Forminhas de chocolate (cortadores)", "Tags para kits de Páscoa"], ideias: ["pascoa", "kit", "adivinha", "achadinhos"] },
  { nome: "Maio", emoji: "🌷", datas: ["2º domingo: Dia das Mães"], produtos: ["Vasos e cachepôs", "Porta-joias com nome", "Luminária “Mãe”", "Porta-receitas / organizadores de cozinha", "Chaveiro com nomes dos filhos"], ideias: ["dia-maes", "cada-pessoa", "monte-comigo", "antes-depois"] },
  { nome: "Junho", emoji: "💘", datas: ["12/6 Dia dos Namorados", "Festas juninas"], produtos: ["Luminária de casal com iniciais", "Chaveiros que se encaixam", "Clicker “LOVE”", "Lembrancinhas de arraiá", "Enfeites juninos (bandeirinhas, fogueira)"], ideias: ["namorados", "junina", "esteouaquele", "ate"] },
  { nome: "Julho", emoji: "🧸", datas: ["Férias escolares", "26/7 Dia dos Avós"], produtos: ["Fidgets e clickers", "Quebra-cabeças e jogos 3D", "Porta-retrato para os avós", "Kits de pintar a peça"], ideias: ["ferias", "dia-avos", "vitra-clicks", "adivinha"] },
  { nome: "Agosto", emoji: "👔", datas: ["2º domingo: Dia dos Pais"], produtos: ["Suporte de controle/headset", "Porta-chaves de parede", "Chaveiro do time", "Organizador de mesa / porta-canetas", "Abridor de garrafa personalizado"], ideias: ["dia-pais", "cada-pessoa", "ranking", "vendidos"] },
  { nome: "Setembro", emoji: "🌸", datas: ["7/9 Independência", "Primavera (dia 22)"], produtos: ["Vasos e mini-jardins", "Flores impressas que não murcham", "Suportes de plantas", "Marcadores de jardim"], ideias: ["primavera", "antes-depois", "achadinhos", "novidades"] },
  { nome: "Outubro", emoji: "🎈", datas: ["12/10 Dia das Crianças", "15/10 Dia dos Professores", "31/10 Halloween"], produtos: ["Brinquedos e fidgets", "Clickers com nome", "Lembrancinhas para professores", "Abóboras, morcegos e caveirinhas", "Porta-doces de Halloween"], ideias: ["dia-criancas", "professores", "halloween", "vitra-clicks"] },
  { nome: "Novembro", emoji: "🖤", datas: ["Black Friday (última sexta)", "Começo das encomendas de Natal"], produtos: ["Kits promocionais (leve 3)", "Enfeites de Natal para pendurar", "Presépios e árvores", "Amigo secreto até R$ 30"], ideias: ["black-friday", "amigo-secreto", "natal-falta", "barato-caro"] },
  { nome: "Dezembro", emoji: "🎄", datas: ["25/12 Natal", "31/12 Réveillon", "Amigo secreto"], produtos: ["Enfeites personalizados com nome", "Bolas de Natal com foto/nome", "Presentes de amigo secreto", "Itens de réveillon (taças, números do ano)"], ideias: ["natal-falta", "faltam-dias", "amigo-secreto", "fim-de-ano"] },
];

// 📅 Uma sugestão para cada dia (calendário de posts)
export function ideiaDoDia(data: Date): { ideia: string; valor?: number } {
  const d = data.getDate(), m = data.getMonth() + 1, sem = data.getDay();
  if (m === 12 && d >= 26) return [{ ideia: "fim-de-ano" }, { ideia: "achadinhos" }, { ideia: "ate", valor: 20 }][d % 3];
  if (m === 12 && d >= 17) return [{ ideia: "faltam-dias" }, { ideia: "natal-presentes", valor: 50 }, { ideia: "cada-pessoa" }, { ideia: "amigo-secreto", valor: 30 }][d % 4];
  if (m === 12) return [{ ideia: "natal-falta" }, { ideia: "ate", valor: 20 }, { ideia: "amigo-secreto", valor: 30 }, { ideia: "adivinha" }, { ideia: "natal-presentes", valor: 50 }, { ideia: "esteouaquele" }, { ideia: "ranking" }][sem];
  // Outros meses: mistura as ideias da época (planejamento do mês) com as de sempre
  const doMes = MESES[m - 1].ideias;
  return [{ ideia: doMes[0] }, { ideia: "ate", valor: 10 }, { ideia: doMes[1] ?? "adivinha" }, { ideia: "novidades" }, { ideia: doMes[2] ?? "esteouaquele" }, { ideia: doMes[3] ?? "achadinhos" }, { ideia: "vendidos" }][sem];
}

// ---------------------------------------------------------------------
// Produto como o gerador precisa
// ---------------------------------------------------------------------
export type ProdutoConteudo = { id: string; nome: string; preco: number | null; fotos: string[]; criado: string | null; destaque: boolean; promo: boolean; colecoes: string[]; vendidos: number; estoque?: number | null };

export type Cena =
  | { tipo: "capa" }
  | { tipo: "produto"; i: number; foto: number; revelar?: boolean }
  | { tipo: "par"; a: number; b: number }
  | { tipo: "tudo" }
  | { tipo: "final" };

export type Config = {
  tema: Tema; titulo: string; frase: string; final: string; loja: string; instagram: string | null; link: string;
  preco: boolean; nota: number | null; modo: Modo; total: boolean; ranking?: boolean;
  estiloPreco: EstiloPreco; moldura: Moldura;
  legendas: Record<string, string>; // legenda de cada produto (por id)
  capaFoto: HTMLImageElement | null; // 📷 foto própria no fundo da capa
  marca: { img: HTMLImageElement | null; canto: Canto }; // selo da MA Online Store
  selo: string; // selo de texto (ex.: "feito em Três Rios 💜")
  semLogo: boolean;
};

type Ctx = CanvasRenderingContext2D;
export const L = 1080, A = 1920;
const suave = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3); // entrada suave
export const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const corTitulo = (t: Tema) => t.corTitulo ?? t.texto;
const cursiva = (f: string) => /Great Vibes|Dancing/.test(f);

function texto(ctx: Ctx, s: string, x: number, y: number, fonte: string, cor: string, alinhar: CanvasTextAlign = "center", sombra = true) {
  ctx.save(); ctx.font = fonte; ctx.fillStyle = cor; ctx.textAlign = alinhar;
  if (sombra) { ctx.shadowColor = "rgba(0,0,0,0.3)"; ctx.shadowBlur = 14; }
  ctx.fillText(s, x, y); ctx.restore();
}
function linhas(ctx: Ctx, s: string, y: number, fonte: string, cor: string, largura: number, max: number, altura: number) {
  ctx.font = fonte;
  const ls = quebrarTexto(ctx, s, largura, max);
  ls.forEach((l, i) => texto(ctx, l, L / 2, y + i * altura, fonte, cor));
  return y + (ls.length - 1) * altura;
}

// ---------------------------------------------------------------------
// 💵 NOTAS (ilustração no estilo das notas do Real: cor e bicho de cada uma)
// ---------------------------------------------------------------------
export const NOTAS: Record<number, { cor: [string, string]; bicho: string; nome: string }> = {
  2: { cor: ["#8cc0e4", "#2c6a99"], bicho: "🐢", nome: "DOIS" },
  5: { cor: ["#c9a7e0", "#6c3f92"], bicho: "🦩", nome: "CINCO" },
  10: { cor: ["#f4a68b", "#b4452c"], bicho: "🦜", nome: "DEZ" },
  20: { cor: ["#f8d47c", "#c08712"], bicho: "🐒", nome: "VINTE" },
  50: { cor: ["#ebb882", "#8f531a"], bicho: "🐆", nome: "CINQUENTA" },
  100: { cor: ["#9ccaf0", "#245f9a"], bicho: "🐟", nome: "CEM" },
  200: { cor: ["#d6cdbf", "#7a6d5c"], bicho: "🐺", nome: "DUZENTOS" },
};
const notaPara = (v: number) => NOTAS[[2, 5, 10, 20, 50, 100, 200].find((n) => n >= v) ?? 200];

export function desenharNota(ctx: Ctx, valor: number, cx: number, cy: number, w: number, ang: number, rotulo?: string) {
  const n = NOTAS[valor] ?? notaPara(valor);
  const h = w * 0.47;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
  ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, n.cor[0]); g.addColorStop(0.55, n.cor[1]); g.addColorStop(1, n.cor[0]);
  ctx.fillStyle = g; retanguloRedondo(ctx, -w / 2, -h / 2, w, h, w * 0.025); ctx.fill(); ctx.shadowColor = "transparent";
  // desenhos finos (guilhochê) e a janela clara com o bicho
  ctx.save(); retanguloRedondo(ctx, -w / 2, -h / 2, w, h, w * 0.025); ctx.clip();
  ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.lineWidth = Math.max(1, w / 500);
  for (let k = 0; k < 14; k++) { ctx.beginPath(); for (let x = -w / 2; x <= w / 2; x += 8) ctx.lineTo(x, -h / 2 + k * (h / 13) + Math.sin(x / (w / 30) + k) * (h / 50)); ctx.stroke(); }
  const jx = w * 0.12, jr = h * 0.34;
  const rg = ctx.createRadialGradient(jx, 0, jr * 0.2, jx, 0, jr); rg.addColorStop(0, "rgba(255,255,255,0.6)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(jx, 0, jr, 0, Math.PI * 2); ctx.fill();
  ctx.font = `${h * 0.42}px system-ui`; ctx.textAlign = "center"; ctx.fillText(n.bicho, jx, h * 0.15);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = Math.max(2, w / 260); retanguloRedondo(ctx, -w / 2 + w * 0.025, -h / 2 + w * 0.025, w - w * 0.05, h - w * 0.05, w * 0.015); ctx.stroke();
  ctx.fillStyle = "#fff";
  // nota de verdade: o valor no canto; como preço: só "R$" no canto e o preço grande
  ctx.textAlign = "left"; ctx.font = `900 ${h * 0.2}px system-ui`; ctx.fillText(rotulo ? "R$" : String(valor), -w / 2 + w * 0.06, -h / 2 + h * 0.3);
  const grande = rotulo ?? String(valor);
  ctx.textAlign = "right"; ctx.font = `900 ${h * (grande.length > 5 ? 0.24 : grande.length > 2 ? 0.32 : 0.4)}px system-ui`; ctx.fillText(grande, w / 2 - w * 0.06, h * 0.36);
  if (!rotulo) { ctx.textAlign = "left"; ctx.font = `800 ${h * 0.1}px system-ui`; ctx.globalAlpha = 0.9; ctx.fillText(`${n.nome} REAIS`, -w / 2 + w * 0.06, h / 2 - h * 0.12); }
  ctx.restore();
}

// 💲 O preço, no estilo escolhido
function desenharPreco(ctx: Ctx, cfg: Config, valor: number | null, s: string, x: number, y: number, tam: number, alpha = 1) {
  const t = cfg.tema;
  ctx.save(); ctx.globalAlpha = alpha;
  if (cfg.estiloPreco === "nota" && valor != null) {
    desenharNota(ctx, Math.max(2, Math.ceil(valor)), x, y, tam * 7.5, -0.04, s.replace("R$", "").trim());
  } else if (cfg.estiloPreco === "etiqueta") {
    ctx.font = `900 ${tam}px system-ui, sans-serif`;
    const w = ctx.measureText(s).width + tam * 1.9, h = tam * 1.7;
    ctx.translate(x, y); ctx.rotate(-0.05);
    ctx.shadowColor = "rgba(0,0,0,0.3)"; ctx.shadowBlur = 20;
    ctx.fillStyle = t.destaque; ctx.beginPath();
    ctx.moveTo(-w / 2 + h * 0.45, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2 + h * 0.45, h / 2); ctx.lineTo(-w / 2, 0); ctx.closePath(); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-w / 2 + h * 0.42, 0, tam * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = corDeLeitura(t.destaque) === "#ffffff" ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.35)"; ctx.setLineDash([8, 8]); ctx.lineWidth = 3;
    ctx.strokeRect(-w / 2 + h * 0.7, -h / 2 + 10, w - h * 0.7 - 10, h - 20); ctx.setLineDash([]);
    ctx.fillStyle = corDeLeitura(t.destaque); ctx.textAlign = "center"; ctx.fillText(s, h * 0.25, tam * 0.35);
  } else if (cfg.estiloPreco === "selo") {
    const r = tam * 1.9;
    ctx.translate(x, y); ctx.rotate(-0.12);
    ctx.shadowColor = "rgba(0,0,0,0.3)"; ctx.shadowBlur = 20; ctx.fillStyle = t.destaque; ctx.beginPath();
    for (let k = 0; k < 32; k++) { const a = (Math.PI * 2 * k) / 32, rr = k % 2 ? r * 0.88 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = corDeLeitura(t.destaque); ctx.textAlign = "center";
    const partes = s.split(" "), ultimo = partes.pop() ?? s, antes = partes.join(" ");
    ctx.font = `800 ${tam * 0.45}px system-ui`; if (antes) ctx.fillText(antes, 0, -tam * 0.35);
    ctx.font = `900 ${tam * (ultimo.length > 6 ? 0.62 : 0.78)}px system-ui`; ctx.fillText(ultimo, 0, tam * 0.45);
  } else {
    ctx.font = `900 ${tam}px system-ui, sans-serif`;
    const w = ctx.measureText(s).width + tam * 1.1, h = tam * 1.6;
    ctx.shadowColor = "rgba(0,0,0,0.3)"; ctx.shadowBlur = 20;
    ctx.fillStyle = t.destaque; retanguloRedondo(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = corDeLeitura(t.destaque); ctx.textAlign = "center"; ctx.fillText(s, x, y + tam * 0.35);
  }
  ctx.restore();
}
// Pílula de texto simples
function pilula(ctx: Ctx, t: Tema, s: string, x: number, y: number, tam: number, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `800 ${tam}px system-ui, sans-serif`;
  const w = ctx.measureText(s).width + tam * 1.1, h = tam * 1.6;
  ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 16; ctx.fillStyle = t.destaque; retanguloRedondo(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = corDeLeitura(t.destaque); ctx.textAlign = "center"; ctx.fillText(s, x, y + tam * 0.35); ctx.restore();
}

// Foto do produto com a moldura escolhida
function fotoComMoldura(ctx: Ctx, cfg: Config, img: HTMLImageElement | null, x: number, y: number, w: number, h: number, zoom = 1) {
  const m = cfg.moldura;
  if (m === "circulo") { const r = Math.min(w, h) / 2; x = x + w / 2 - r; y = y + h / 2 - r; w = h = r * 2; }
  const borda = m === "sem" ? 0 : m === "polaroid" ? 26 : 14;
  ctx.save();
  if (m === "polaroid") { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.025); ctx.translate(-(x + w / 2), -(y + h / 2)); }
  ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 40; ctx.fillStyle = "#fff";
  if (m === "circulo") { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2 + borda, 0, Math.PI * 2); ctx.fill(); }
  else if (m === "polaroid") ctx.fillRect(x - borda, y - borda, w + borda * 2, h + borda * 2 + 90);
  else if (m === "arredondada") { retanguloRedondo(ctx, x - borda, y - borda, w + borda * 2, h + borda * 2, 54); ctx.fill(); }
  ctx.shadowColor = "transparent";
  if (m === "circulo") { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2); ctx.clip(); }
  else if (m === "polaroid" || m === "sem") { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); }
  else { retanguloRedondo(ctx, x, y, w, h, 42); ctx.clip(); }
  ctx.fillStyle = "#eee"; ctx.fillRect(x, y, w, h);
  if (img) fotoCobrindo(ctx, img, x - (w * (zoom - 1)) / 2, y - (h * (zoom - 1)) / 2, w * zoom, h * zoom);
  else texto(ctx, "📷", x + w / 2, y + h / 2, "200px system-ui", "#999");
  ctx.restore();
  return { x, y, w, h };
}

function logoRedonda(ctx: Ctx, logo: HTMLImageElement | null, x: number, y: number, r: number) {
  if (!logo) return;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.shadowColor = "transparent";
  ctx.clip(); fotoCobrindo(ctx, logo, x - r, y - r, r * 2, r * 2); ctx.restore();
}

// Selo da MA Online Store num cantinho + selo de texto embaixo
function cantinhos(ctx: Ctx, cfg: Config) {
  const { img, canto } = cfg.marca;
  if (img && canto !== "nenhum") {
    const x = canto.endsWith("e") ? 72 : L - 72, y = canto.startsWith("s") ? 80 : A - 80;
    ctx.save(); ctx.globalAlpha = 0.92; logoRedonda(ctx, img, x, y, 40); ctx.restore();
  }
  if (cfg.selo.trim()) {
    ctx.save(); ctx.font = "700 30px system-ui"; const w = ctx.measureText(cfg.selo).width + 44;
    ctx.fillStyle = "rgba(0,0,0,0.38)"; retanguloRedondo(ctx, L / 2 - w / 2, A - 95, w, 52, 26); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(cfg.selo, L / 2, A - 58); ctx.restore();
  }
}

// ---------------------------------------------------------------------
// Desenha UMA cena. t = 0..1 (andamento da cena no vídeo; 1 = imagem parada)
// ---------------------------------------------------------------------
export function desenharCena(ctx: Ctx, cena: Cena, t: number, cfg: Config, produtos: ProdutoConteudo[], fotos: Map<string, HTMLImageElement | null>, logo: HTMLImageElement | null, semente: number) {
  const tema = cfg.tema;
  const minhaLogo = cfg.semLogo ? null : logo;
  desenharFundo(ctx, tema, L, A, semente);
  const e = suave(t * 2.2); // entrada nos primeiros ~45%
  const fonteTitulo = (base: number) => `800 ${cursiva(tema.fonteTitulo) ? Math.round(base * 1.3) : base}px ${tema.fonteTitulo}`;

  if (cena.tipo === "capa") {
    if (cfg.capaFoto) {
      // 📷 Foto própria (ex.: a mão com a nota): ocupa a tela, texto por cima
      const z = 1 + t * 0.06;
      fotoCobrindo(ctx, cfg.capaFoto, -(L * (z - 1)) / 2, -(A * (z - 1)) / 2, L * z, A * z);
      const g = ctx.createLinearGradient(0, 0, 0, A); g.addColorStop(0, "rgba(0,0,0,0.6)"); g.addColorStop(0.45, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.35)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, L, A);
      logoRedonda(ctx, minhaLogo, L / 2, 200, 80);
      ctx.globalAlpha = e;
      const y = linhas(ctx, cfg.titulo, 420 + (1 - e) * 50, fonteTitulo(100), "#ffffff", L - 140, 3, cursiva(tema.fonteTitulo) ? 130 : 112);
      if (cfg.frase) texto(ctx, cfg.frase, L / 2, y + 100, "600 50px system-ui, sans-serif", "#ffffff");
      ctx.globalAlpha = 1;
      cantinhos(ctx, cfg);
      return;
    }
    logoRedonda(ctx, minhaLogo, L / 2, 300, 95);
    ctx.globalAlpha = e;
    const y = linhas(ctx, cfg.titulo, 560 + (1 - e) * 60, fonteTitulo(108), corTitulo(tema), L - 140, 3, cursiva(tema.fonteTitulo) ? 140 : 118);
    if (cfg.frase) texto(ctx, cfg.frase, L / 2, y + 110, "600 52px system-ui, sans-serif", tema.texto);
    ctx.globalAlpha = 1;
    if (cfg.nota) {
      desenharNota(ctx, cfg.nota, L / 2, 1330 - (1 - e) * 300, 780, -0.12 + Math.sin(t * 6) * 0.03);
      texto(ctx, "🫴", L / 2 + 40, 1690, "260px system-ui", "#000", "center", false);
    } else {
      const com = produtos.filter((p) => fotos.get(p.fotos[0] ?? "")).slice(0, 3);
      com.forEach((p, i) => {
        const s = 400, [dx, ang] = [[-260, -0.12], [260, 0.12], [0, 0]][com.length === 1 ? 2 : i] as [number, number];
        ctx.save(); ctx.translate(L / 2 + dx, 1320 + (1 - e) * 200 + (i === 2 ? 60 : 0)); ctx.rotate(ang);
        ctx.shadowColor = "rgba(0,0,0,0.3)"; ctx.shadowBlur = 30; ctx.fillStyle = "#fff"; ctx.fillRect(-s / 2 - 16, -s / 2 - 16, s + 32, s + 32); ctx.shadowColor = "transparent";
        ctx.beginPath(); ctx.rect(-s / 2, -s / 2, s, s); ctx.clip(); fotoCobrindo(ctx, fotos.get(p.fotos[0])!, -s / 2, -s / 2, s, s); ctx.restore();
      });
    }
    cantinhos(ctx, cfg);
    return;
  }

  if (cena.tipo === "produto" && cfg.modo === "montecomigo") {
    // 🧺 MONTE COMIGO: a peça nova grande + as que já entraram no kit + total
    const p = produtos[cena.i];
    const img = fotos.get(p.fotos[cena.foto] ?? p.fotos[0] ?? "") ?? null;
    texto(ctx, `+ ${cfg.legendas[p.id]?.trim() || p.nome}`, L / 2, 200 - (1 - e) * 30, "800 60px system-ui, sans-serif", corTitulo(tema));
    fotoComMoldura(ctx, cfg, img, 140, 270, L - 280, 880, 1 + t * 0.06);
    const ate = produtos.slice(0, cena.i + 1), w = 150, vao = 18, larg = ate.length * w + (ate.length - 1) * vao;
    ate.forEach((q, k) => {
      const x = L / 2 - larg / 2 + k * (w + vao), y = 1250, a = k === cena.i ? e : 1;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 60);
      ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 16; ctx.fillStyle = "#fff"; retanguloRedondo(ctx, x, y, w, w, 24); ctx.fill(); ctx.shadowColor = "transparent";
      ctx.beginPath(); retanguloRedondo(ctx, x + 8, y + 8, w - 16, w - 16, 18); ctx.clip(); const f = fotos.get(q.fotos[0] ?? ""); if (f) fotoCobrindo(ctx, f, x + 8, y + 8, w - 16, w - 16);
      ctx.restore();
    });
    texto(ctx, `${ate.length} ${ate.length === 1 ? "peça" : "peças"} no kit`, L / 2, 1500, "700 52px system-ui, sans-serif", tema.texto);
    if (cfg.preco) {
      const soma = ate.reduce((s2, q) => s2 + (q.preco ?? 0), 0);
      desenharPreco(ctx, { ...cfg, estiloPreco: cfg.estiloPreco === "nota" ? "pilula" : cfg.estiloPreco }, soma, `Total: ${fmt(soma)}`, L / 2, 1640, 58, e);
    }
    cantinhos(ctx, cfg);
    return;
  }

  if (cena.tipo === "produto" && cfg.modo === "antesdepois") {
    // ✨ ANTES E DEPOIS: em cima o "antes" (2ª foto, ou o fio de filamento), embaixo a peça pronta
    const p = produtos[cena.i];
    const depois = fotos.get(p.fotos[0] ?? "") ?? null;
    const antes = p.fotos.length > 1 ? fotos.get(p.fotos[p.fotos.length - 1]) ?? null : null;
    const h = 760, x = 90, w = L - 180;
    const caixaA = { y: 170 }, caixaD = { y: 170 + h + 60 };
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.3)"; ctx.shadowBlur = 24; ctx.fillStyle = "#fff"; retanguloRedondo(ctx, x - 12, caixaA.y - 12, w + 24, h + 24, 40); ctx.fill(); ctx.restore();
    ctx.save(); retanguloRedondo(ctx, x, caixaA.y, w, h, 30); ctx.clip();
    if (antes) { ctx.filter = "grayscale(0.6)"; fotoCobrindo(ctx, antes, x, caixaA.y, w, h); ctx.filter = "none"; }
    else {
      ctx.fillStyle = "#f5f5f4"; ctx.fillRect(x, caixaA.y, w, h);
      texto(ctx, "🧵", L / 2, caixaA.y + h / 2 + 60, "260px system-ui", "#000", "center", false);
      texto(ctx, "só um fio de filamento…", L / 2, caixaA.y + h - 70, "700 50px system-ui", "#57534e", "center", false);
    }
    ctx.restore();
    const r = suave(t * 1.6 - 0.25); // o "depois" aparece deslizando
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.3)"; ctx.shadowBlur = 24; ctx.fillStyle = "#fff"; ctx.globalAlpha = r; retanguloRedondo(ctx, x - 12, caixaD.y - 12 + (1 - r) * 80, w + 24, h + 24, 40); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = r; retanguloRedondo(ctx, x, caixaD.y + (1 - r) * 80, w, h, 30); ctx.clip(); if (depois) fotoCobrindo(ctx, depois, x, caixaD.y + (1 - r) * 80, w, h); ctx.restore();
    pilula(ctx, { ...tema, destaque: "#57534e" }, "ANTES", x + 150, caixaA.y + 70, 44, 1);
    pilula(ctx, tema, "DEPOIS ✨", x + 190, caixaD.y + 70 + (1 - r) * 80, 44, r);
    ctx.font = "800 56px system-ui, sans-serif";
    texto(ctx, quebrarTexto(ctx, cfg.legendas[p.id]?.trim() || p.nome, L - 140, 1)[0] ?? "", L / 2, caixaD.y + h + 110, "800 56px system-ui, sans-serif", tema.texto);
    cantinhos(ctx, cfg);
    return;
  }

  if (cena.tipo === "produto") {
    const p = produtos[cena.i];
    const img = fotos.get(p.fotos[cena.foto] ?? p.fotos[0] ?? "") ?? null;
    const legenda = cfg.legendas[p.id]?.trim();
    if (legenda) texto(ctx, legenda, L / 2, 195 - (1 - e) * 30, fonteTitulo(70), corTitulo(tema));
    else if (cfg.modo === "adivinha" && !cena.revelar) texto(ctx, "Quanto custa? 🤔", L / 2, 190, "800 64px system-ui", tema.texto);
    const caixa = fotoComMoldura(ctx, cfg, img, 70, 260, L - 140, cfg.moldura === "polaroid" ? 1060 : 1150, 1 + t * 0.08);
    // número do produto (ou posição no ranking: 5º, 4º... 1º)
    const n = cfg.ranking ? `${produtos.length - cena.i}º` : `${cena.i + 1}`;
    const nx = cfg.moldura === "circulo" ? L / 2 : caixa.x + 70, ny = caixa.y;
    ctx.save(); ctx.fillStyle = tema.destaque; ctx.beginPath(); ctx.arc(nx, ny, 70, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    texto(ctx, n, nx, ny + 28, `900 ${n.length > 2 ? 60 : 80}px system-ui`, corDeLeitura(tema.destaque), "center", false);
    if (p.fotos.length > 1 && cfg.moldura !== "circulo") p.fotos.slice(0, 4).forEach((_, k) => { ctx.fillStyle = k === cena.foto ? "#fff" : "rgba(255,255,255,0.45)"; ctx.beginPath(); ctx.arc(L / 2 - (Math.min(4, p.fotos.length) - 1) * 18 + k * 36, caixa.y + caixa.h - 40, 10, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = e;
    ctx.font = "800 64px system-ui, sans-serif";
    const nomes = quebrarTexto(ctx, p.nome, L - 140, 2);
    const yNome = Math.max(1520, caixa.y + caixa.h + (cfg.moldura === "polaroid" ? 190 : 100));
    nomes.forEach((l, k) => texto(ctx, l, L / 2, yNome + k * 74 + (1 - e) * 40, "800 64px system-ui, sans-serif", tema.texto));
    ctx.globalAlpha = 1;
    if (cfg.preco && p.preco != null) {
      const yp = yNome + nomes.length * 74 + (cfg.estiloPreco === "nota" ? 120 : cfg.estiloPreco === "selo" ? 100 : 60);
      if (cfg.modo === "adivinha" && !cena.revelar) pilula(ctx, tema, "R$ ???", L / 2, yp, 60, e);
      else desenharPreco(ctx, cfg, p.preco, fmt(p.preco), L / 2, yp, 58, cfg.modo === "adivinha" ? suave((t - 0.1) * 4) : e);
    }
    cantinhos(ctx, cfg);
    return;
  }

  if (cena.tipo === "par") {
    texto(ctx, cfg.titulo, L / 2, 250, fonteTitulo(92), corTitulo(tema));
    [cena.a, cena.b].forEach((idx, k) => {
      const p = produtos[idx]; if (!p) return;
      const w = 460, h = 760, x = k ? L / 2 + 20 : L / 2 - 20 - w, y = 470 + (1 - e) * (k ? 80 : -80);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.3)"; ctx.shadowBlur = 30; ctx.fillStyle = "#fff"; retanguloRedondo(ctx, x, y, w, h + 190, 40); ctx.fill(); ctx.restore();
      ctx.save(); retanguloRedondo(ctx, x + 16, y + 16, w - 32, h - 32, 30); ctx.clip(); const img = fotos.get(p.fotos[0] ?? ""); if (img) fotoCobrindo(ctx, img, x + 16, y + 16, w - 32, h - 32); ctx.restore();
      ctx.font = "800 40px system-ui"; quebrarTexto(ctx, p.nome, w - 50, 2).forEach((l, j) => texto(ctx, l, x + w / 2, y + h + 50 + j * 46, "800 40px system-ui", "#1c1917", "center", false));
      if (cfg.preco && p.preco != null) texto(ctx, fmt(p.preco), x + w / 2, y + h + 160, "900 42px system-ui", "#6b6b6b", "center", false);
      ctx.save(); ctx.fillStyle = tema.destaque; ctx.beginPath(); ctx.arc(x + w / 2, y, 56, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      texto(ctx, k ? "B" : "A", x + w / 2, y + 24, "900 64px system-ui", corDeLeitura(tema.destaque), "center", false);
    });
    texto(ctx, "VS", L / 2, 900, "900 80px system-ui", tema.texto);
    if (cfg.frase) texto(ctx, cfg.frase, L / 2, 1560, "700 56px system-ui", tema.texto);
    cantinhos(ctx, cfg);
    return;
  }

  if (cena.tipo === "tudo") {
    texto(ctx, cfg.preco ? "Tudo isso aqui 👇" : "Qual o seu favorito? 👇", L / 2, 220, "800 76px system-ui", tema.texto);
    const n = produtos.length, cols = n <= 4 ? 2 : 3, lin = Math.ceil(n / cols);
    const gx = 50, gy = 300, vao = 24, w = (L - gx * 2 - vao * (cols - 1)) / cols, hMax = cfg.total ? 1260 : 1400, h = Math.min(w * 1.35, (hMax - vao * (lin - 1)) / lin);
    produtos.forEach((p, i) => {
      const c = i % cols, r = Math.floor(i / cols), x = gx + c * (w + vao), y = gy + r * (h + vao);
      const a = suave(t * 3 - i * 0.15);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 40);
      ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 20; ctx.fillStyle = "#fff"; retanguloRedondo(ctx, x, y, w, h, 28); ctx.fill(); ctx.shadowColor = "transparent";
      const fh = h - (cfg.preco ? 120 : 80);
      ctx.save(); retanguloRedondo(ctx, x + 10, y + 10, w - 20, fh - 10, 20); ctx.clip(); const img = fotos.get(p.fotos[0] ?? ""); if (img) fotoCobrindo(ctx, img, x + 10, y + 10, w - 20, fh - 10); ctx.restore();
      ctx.font = `700 ${cols === 3 ? 28 : 34}px system-ui`; ctx.fillStyle = "#1c1917"; ctx.textAlign = "center";
      ctx.fillText(quebrarTexto(ctx, cfg.legendas[p.id]?.trim() || p.nome, w - 24, 1)[0] ?? "", x + w / 2, y + fh + 38);
      if (cfg.preco && p.preco != null) { ctx.font = `900 ${cols === 3 ? 32 : 38}px system-ui`; ctx.fillStyle = "#e11d48"; ctx.fillText(fmt(p.preco), x + w / 2, y + fh + 86); }
      ctx.restore();
    });
    if (cfg.total && cfg.preco) {
      const soma = produtos.reduce((s, p) => s + (p.preco ?? 0), 0);
      desenharPreco(ctx, { ...cfg, estiloPreco: cfg.estiloPreco === "nota" || cfg.estiloPreco === "selo" ? "pilula" : cfg.estiloPreco }, soma, `Tudo por ${fmt(soma)}`, L / 2, 1720, 58, suave(t * 2 - 0.6));
    }
    cantinhos(ctx, cfg);
    return;
  }

  // final
  logoRedonda(ctx, minhaLogo, L / 2, 620, 150);
  ctx.globalAlpha = e;
  linhas(ctx, cfg.final, 940, fonteTitulo(92), corTitulo(tema), L - 140, 2, 110);
  texto(ctx, cfg.loja, L / 2, 1200, "800 64px system-ui", tema.texto);
  if (cfg.instagram) texto(ctx, `@${cfg.instagram}`, L / 2, 1290, "600 52px system-ui", tema.texto);
  pilula(ctx, tema, "📲 Peça pelo WhatsApp", L / 2, 1470, 54, e);
  texto(ctx, cfg.link.replace(/^https?:\/\//, ""), L / 2, 1620, "500 40px system-ui", tema.texto);
  ctx.globalAlpha = 1;
  cantinhos(ctx, cfg);
}


// ---------------------------------------------------------------------
// 📐 FEED 4:5 (1080 × 1350) e CARROSSEL: a cena do Story é encaixada
// inteira no meio, com o mesmo fundo do tema nas laterais.
// ---------------------------------------------------------------------
export const A_FEED = 1350;
export function paraFeed(destino: CanvasRenderingContext2D, story: HTMLCanvasElement, tema: Tema, semente: number) {
  desenharFundo(destino, tema, L, A_FEED, semente);
  const esc = A_FEED / A, w = L * esc;
  destino.save(); destino.shadowColor = "rgba(0,0,0,0.25)"; destino.shadowBlur = 30;
  destino.drawImage(story, (L - w) / 2, 0, w, A_FEED); destino.restore();
}

// ---------------------------------------------------------------------
// ✍️ LEGENDA PRONTA para o post (texto + chamada + hashtags)
// ---------------------------------------------------------------------
const HASHTAGS_BASE = ["#impressao3d", "#impressão3d", "#presentepersonalizado", "#presentecriativo", "#feitoamao", "#3dprinting"];
export function legendaPronta(o: { ideia: Ideia; titulo: string; frase: string; final: string; loja: string; instagram: string | null; link: string; produtos: ProdutoConteudo[]; preco: boolean; cidade?: string }) {
  const nomes = o.produtos.slice(0, 8).map((p, i) => `${o.ideia.ranking ? `${o.produtos.length - i}º` : `${i + 1}.`} ${p.nome}${o.preco && p.preco != null ? ` — ${fmt(p.preco)}` : ""}`);
  const tagLoja = `#${o.loja.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "")}`;
  const temas: Record<string, string[]> = {
    "Natal e fim de ano": ["#natal", "#presentedenatal", "#natal2026", "#amigosecreto"],
    "Preço": ["#achadinhos", "#presentebarato", "#lembrancinha"],
    "Engajamento": ["#trend", "#reels", "#kitpresente"],
    "Loja": ["#novidade", "#lojaonline", "#decoracao"],
  };
  const cidade = (o.cidade ?? "Três Rios").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
  const tags = [...new Set([tagLoja, ...(temas[o.ideia.grupo] ?? []), ...HASHTAGS_BASE, `#${cidade}`, `#${cidade}rj`, "#sulfluminense"])].slice(0, 15);
  return [
    `${o.titulo} ${o.ideia.emoji}`,
    o.frase,
    "",
    ...nomes,
    "",
    o.final,
    `🛍️ Peça pelo WhatsApp ou no link da bio${o.instagram ? ` (@${o.instagram})` : ""}`,
    `🔗 ${o.link}`,
    "",
    tags.join(" "),
  ].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}
