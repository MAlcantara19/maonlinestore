// =====================================================================
// 🔣 SÍMBOLOS DAS TECLAS e 🖼️ FORMATOS DO CLICKER POR IMAGEM
// Cada símbolo tem: o desenho (emoji, só para a prévia — na peça ele sai
// numa cor só), o nome em português (o cliente vê) e o nome em inglês
// (para achar igualzinho no Gerador de Clicker na hora de imprimir).
// =====================================================================

export type Simbolo = { e: string; n: string; en: string };
export type GrupoSimbolos = { id: string; nome: string; itens: Simbolo[] };

const s = (e: string, n: string, en: string): Simbolo => ({ e, n, en });

export const SIMBOLOS: GrupoSimbolos[] = [
  { id: "populares", nome: "⭐ Populares", itens: [
    s("❤", "coração", "heart"), s("★", "estrela", "star"), s("🐾", "patinha", "paw"), s("☺", "carinha feliz", "smile"),
    s("👑", "coroa", "crown"), s("🦋", "borboleta", "butterfly"), s("🌙", "lua", "moon"), s("⚡", "raio", "bolt"),
    s("🌸", "flor", "flower"), s("☀", "sol", "sun"), s("💎", "diamante", "gem"), s("🎮", "controle", "gamepad"),
    s("🎵", "nota musical", "music"), s("🍀", "trevo", "clover"), s("🔥", "fogo", "fire"), s("✨", "brilhos", "sparkles"),
  ] },
  { id: "carinhas", nome: "😊 Carinhas", itens: [
    s("😀", "sorrisão", "grin"), s("😂", "chorando de rir", "joy"), s("😍", "apaixonado", "heart eyes"), s("😎", "óculos escuros", "sunglasses"),
    s("😉", "piscadinha", "wink"), s("😘", "beijinho", "kiss"), s("😜", "língua de fora", "tongue"), s("🥰", "fofo", "smiling hearts"),
    s("😇", "anjinho", "halo"), s("🤩", "estrelado", "star struck"), s("😴", "dormindo", "sleeping"), s("🥳", "festa", "party"),
    s("🐱", "gatinho", "cat face"), s("🐶", "cachorrinho", "dog face"), s("🐻", "ursinho", "bear face"), s("🐰", "coelhinho", "rabbit face"),
  ] },
  { id: "bichos", nome: "🐾 Bichinhos", itens: [
    s("🐱", "gato", "cat"), s("🐶", "cachorro", "dog"), s("🐼", "panda", "panda"), s("🐨", "coala", "koala"),
    s("🦁", "leão", "lion"), s("🦄", "unicórnio", "unicorn"), s("🦉", "coruja", "owl"), s("🐧", "pinguim", "penguin"),
    s("🐸", "sapinho", "frog"), s("🐙", "polvo", "octopus"), s("🐬", "golfinho", "dolphin"), s("🐢", "tartaruga", "turtle"),
    s("🦖", "dinossauro", "dinosaur"), s("🐝", "abelha", "bee"), s("🐞", "joaninha", "ladybug"), s("🐟", "peixe", "fish"),
  ] },
  { id: "natureza", nome: "🌿 Natureza e coisas", itens: [
    s("🌷", "tulipa", "tulip"), s("🌻", "girassol", "sunflower"), s("🌵", "cacto", "cactus"), s("🍃", "folha", "leaf"),
    s("🌈", "arco-íris", "rainbow"), s("☁", "nuvem", "cloud"), s("❄", "floco de neve", "snowflake"), s("💧", "gota", "drop"),
    s("🚀", "foguete", "rocket"), s("✈", "avião", "plane"), s("⚓", "âncora", "anchor"), s("🔑", "chave", "key"),
    s("☕", "café", "coffee"), s("🎁", "presente", "gift"), s("🎈", "balão", "balloon"), s("🏠", "casinha", "home"),
  ] },
  { id: "esportes", nome: "⚽ Esportes e jogos", itens: [
    s("⚽", "futebol", "soccer"), s("🏀", "basquete", "basketball"), s("🏐", "vôlei", "volleyball"), s("🎾", "tênis", "tennis"),
    s("🏈", "futebol americano", "football"), s("⚾", "beisebol", "baseball"), s("🥊", "luva de boxe", "boxing"), s("🏆", "troféu", "trophy"),
    s("🎲", "dado", "dice"), s("♟", "xadrez", "chess pawn"), s("🎯", "alvo", "target"), s("🏁", "bandeira de chegada", "checkered flag"),
    s("🕹", "joystick", "joystick"), s("👾", "monstrinho gamer", "space invader"), s("🧩", "quebra-cabeça", "puzzle"), s("🎳", "boliche", "bowling"),
  ] },
  { id: "arte", nome: "🎨 Música e arte", itens: [
    s("🎵", "nota musical", "music note"), s("🎶", "notas", "music notes"), s("🎹", "teclado", "piano"), s("🎸", "violão", "guitar"),
    s("🎧", "fone", "headphones"), s("🎤", "microfone", "mic"), s("🥁", "bateria", "drum"), s("🎨", "paleta", "palette"),
    s("🖌", "pincel", "brush"), s("✏", "lápis", "pencil"), s("📷", "câmera", "camera"), s("🎬", "claquete", "clapper"),
    s("📚", "livros", "books"), s("💡", "lâmpada", "bulb"), s("✂", "tesoura", "scissors"), s("🩰", "balé", "ballet"),
  ] },
  { id: "comidas", nome: "🍓 Comidas", itens: [
    s("🍓", "morango", "strawberry"), s("🍒", "cereja", "cherry"), s("🍉", "melancia", "watermelon"), s("🍎", "maçã", "apple"),
    s("🥑", "abacate", "avocado"), s("🍕", "pizza", "pizza"), s("🍔", "hambúrguer", "burger"), s("🍩", "rosquinha", "donut"),
    s("🍦", "sorvete", "ice cream"), s("🧁", "cupcake", "cupcake"), s("🎂", "bolo", "cake"), s("🍫", "chocolate", "chocolate"),
    s("🍪", "biscoito", "cookie"), s("🍿", "pipoca", "popcorn"), s("🧀", "queijo", "cheese"), s("🥐", "croissant", "croissant"),
  ] },
  { id: "datas", nome: "🎄 Datas especiais", itens: [
    s("🎄", "árvore de Natal", "christmas tree"), s("🎅", "Papai Noel", "santa"), s("⛄", "boneco de neve", "snowman"), s("🔔", "sino", "bell"),
    s("🎃", "abóbora", "pumpkin"), s("👻", "fantasma", "ghost"), s("🦇", "morcego", "bat"), s("💀", "caveira", "skull"),
    s("🐣", "pintinho", "chick"), s("🥚", "ovo de Páscoa", "egg"), s("💐", "buquê", "bouquet"), s("💍", "aliança", "ring"),
    s("🎓", "formatura", "graduation"), s("🍾", "champanhe", "champagne"), s("🎆", "fogos", "fireworks"), s("🇧🇷", "Brasil", "brazil"),
  ] },
];

export const TODOS_SIMBOLOS: Simbolo[] = SIMBOLOS.flatMap((g) => g.itens);
export const simboloPorEmoji = (e: string) => TODOS_SIMBOLOS.find((x) => x.e === e) ?? null;

// 🔎 Busca por nome (português ou inglês), sem acento
const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export function buscarSimbolos(termo: string): Simbolo[] {
  const t = semAcento(termo.trim());
  if (!t) return [];
  const vistos = new Set<string>();
  return TODOS_SIMBOLOS.filter((x) => (semAcento(x.n).includes(t) || x.en.includes(t)) && !vistos.has(x.e) && vistos.add(x.e));
}

// 🖼️ Formatos prontos do clicker POR IMAGEM (a peça toma a forma do desenho)
export type FormaImagem = { id: string; nome: string; emoji: string; grupo: string; ativa: boolean; foto?: string | null };
const f = (id: string, nome: string, emoji: string, grupo: string): FormaImagem => ({ id, nome, emoji, grupo, ativa: true });
export const FORMAS_PADRAO: FormaImagem[] = [
  f("pata", "Patinha", "🐾", "Fofinhos"), f("coracao", "Coração", "❤️", "Fofinhos"), f("cachorro", "Cachorro", "🐶", "Fofinhos"),
  f("gato", "Gatinho", "🐱", "Fofinhos"), f("urso", "Ursinho", "🐻", "Fofinhos"), f("estrela", "Estrela", "⭐", "Fofinhos"),
  f("queijo", "Queijo", "🧀", "Divertidos"), f("abacate", "Abacate", "🥑", "Divertidos"), f("rosquinha", "Rosquinha", "🍩", "Divertidos"),
  f("gorro", "Gorro do Papai Noel", "🎅", "Natal"), f("arvore", "Árvore de Natal", "🎄", "Natal"), f("boneco-neve", "Boneco de neve", "⛄", "Natal"),
  f("bengala", "Bengala doce", "🍬", "Natal"), f("presente", "Presente", "🎁", "Natal"), f("rena", "Rena", "🦌", "Natal"),
  f("abobora", "Abóbora", "🎃", "Halloween"), f("fantasma", "Fantasma", "👻", "Halloween"), f("morcego", "Morcego", "🦇", "Halloween"),
  f("caveira", "Caveira", "💀", "Halloween"), f("chapeu-bruxa", "Chapéu de bruxa", "🧙", "Halloween"),
  f("sol", "Sol", "☀️", "Verão"), f("melancia", "Melancia", "🍉", "Verão"), f("concha", "Concha", "🐚", "Verão"),
];
