// =====================================================================
// 🎁 PÁGINAS "PRESENTE PARA..." — cada público tem palavras que o site
// procura no nome/descrição dos produtos (busca inteligente).
// Para criar um público novo, copie uma linha e mude as palavras.
// =====================================================================
export type Publico = { id: string; nome: string; emoji: string; titulo: string; frase: string; palavras: string[] };

export const PUBLICOS: Publico[] = [
  { id: "mae", nome: "Mãe", emoji: "💐", titulo: "Presente para mãe", frase: "Para quem merece o mundo", palavras: ["mae", "flor", "vaso", "coracao", "porta retrato", "foto", "vela", "aroma", "joia", "decoracao", "amor"] },
  { id: "pai", nome: "Pai", emoji: "💙", titulo: "Presente para pai", frase: "Para o herói da família", palavras: ["pai", "chaveiro", "carro", "futebol", "time", "churrasco", "ferramenta", "porta copo", "suporte", "celular"] },
  { id: "namorados", nome: "Namorado(a)", emoji: "💘", titulo: "Presente para namorado(a)", frase: "Para quem faz seu coração clicar", palavras: ["coracao", "amor", "casal", "nome", "personalizado", "foto", "luminaria", "inicial", "chaveiro"] },
  { id: "criancas", nome: "Crianças", emoji: "🧸", titulo: "Presente para crianças", frase: "Diversão que vira lembrança", palavras: ["kids", "crianca", "infantil", "brinquedo", "boneco", "dinossauro", "clicker", "fidget", "dragao", "animal", "miniatura"] },
  { id: "gamer", nome: "Gamer / geek", emoji: "🎮", titulo: "Presente para gamer e geek", frase: "Do controle à estante", palavras: ["gamer", "game", "controle", "geek", "anime", "suporte", "headset", "pokemon", "miniatura", "dragao", "boneco", "action"] },
  { id: "pet", nome: "Quem ama pets", emoji: "🐾", titulo: "Presente para quem ama pets", frase: "Para tutores apaixonados", palavras: ["pet", "pata", "cachorro", "gato", "dog", "cat", "patinha", "animal"] },
  { id: "professor", nome: "Professor(a)", emoji: "🍎", titulo: "Presente para professor(a)", frase: "Gratidão em forma de presente", palavras: ["professor", "escola", "caneta", "lapis", "porta caneta", "suporte", "marca pagina", "livro", "organizador", "mesa"] },
  { id: "casa", nome: "Casa / decoração", emoji: "🏡", titulo: "Presente para a casa", frase: "Deixa qualquer cantinho mais bonito", palavras: ["vaso", "decoracao", "luminaria", "cachepo", "porta", "organizador", "casa", "parede", "mesa", "suporte"] },
  { id: "amigo-secreto", nome: "Amigo secreto", emoji: "🎁", titulo: "Ideias para amigo secreto", frase: "Acerta em cheio sem estourar o valor", palavras: ["chaveiro", "clicker", "mini", "porta", "caneca", "fidget", "miniatura", "lembranca"] },
  { id: "quem-tem-tudo", nome: "Quem tem tudo", emoji: "✨", titulo: "Presente para quem tem tudo", frase: "Diferente de tudo que a pessoa já ganhou", palavras: ["personalizado", "nome", "foto", "exclusivo", "luminaria", "3d", "miniatura", "litofania"] },
];
