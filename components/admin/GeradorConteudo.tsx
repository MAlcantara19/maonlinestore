"use client";
// =====================================================================
// 📲 GERADOR DE CONTEÚDO PARA STORIES / REELS
//   📅 Calendário: uma ideia pronta para cada dia (Natal, fim de ano...)
//   1. Ideia (trend)  2. Produtos (vêm do catálogo; sorteia e troca)
//   3. Textos e legenda de cada produto  4. Visual (cores, fonte,
//      enfeites, moldura, estilo do preço, foto própria na capa, logo,
//      selo da MA Online Store no cantinho, selo de texto)
//   5. Tempo do vídeo → sai em IMAGENS e em VÍDEO prontos para postar.
// As escolhas de visual ficam guardadas neste aparelho.
// =====================================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { ENFEITES, FONTES_TITULO, TEMAS, corDeLeitura, escurecer, mistura, sorteio, type Enfeite, type Tema } from "@/lib/catalogo";
import { A, A_FEED, IDEIAS, L, MESES, NOTAS, desenharCena, fmt, ideiaDoDia, legendaPronta, paraFeed, textoIdeia, type Canto, type Cena, type Config, type EstiloPreco, type Moldura, type Ordem, type Origem, type ProdutoConteudo } from "@/lib/conteudo";

type Loja = { nome: string; slug: string; cor: string; logo_url: string | null; instagram: string | null };
type Colecao = { id: string; nome: string };
type Visual = {
  fundo1: string | null; fundo2: string | null; destaque: string | null; fonte: string; enfeites: Enfeite[] | null;
  estiloPreco: EstiloPreco; moldura: Moldura; canto: Canto; selo: string; semLogo: boolean; instagram: string;
};

const imagens = new Map<string, Promise<HTMLImageElement | null>>();
const carregar = (src: string | null) => {
  if (!src) return Promise.resolve(null);
  if (!imagens.has(src)) imagens.set(src, new Promise((ok) => { const i = new Image(); if (!src.startsWith("blob:")) i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }));
  return imagens.get(src)!;
};
const limparInsta = (s: string | null | undefined) => (s ?? "").trim().replace(/^@/, "").replace(/.*instagram\.com\//, "").replace(/[/?].*$/, "");
const GRUPOS = ["Preço", "Natal e fim de ano", "Datas do ano", "Engajamento", "Loja"] as const;
const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export default function GeradorConteudo({ loja, produtos, colecoes, site }: { loja: Loja; produtos: ProdutoConteudo[]; colecoes: Colecao[]; site: string }) {
  const chaveVisual = `conteudo-visual:${loja.slug}`;
  const [ideiaId, setIdeiaId] = useState("ate");
  const ideia = IDEIAS.find((i) => i.id === ideiaId)!;
  const [valor, setValor] = useState<number>(10);
  const [qtd, setQtd] = useState(5);
  const [origem, setOrigem] = useState<Origem>("todos");
  const [ordem, setOrdem] = useState<Ordem>("aleatorio");
  const [temaId, setTemaId] = useState("candy");
  const [titulo, setTitulo] = useState(ideia.titulo);
  const [frase, setFrase] = useState(ideia.frase);
  const [final, setFinal] = useState(ideia.final);
  const [legendas, setLegendas] = useState<Record<string, string>>({});
  const [preco, setPreco] = useState(true);
  const [nota, setNota] = useState(true);
  const [junto, setJunto] = useState<"fim" | "comeco" | "nao">("fim");
  const [total, setTotal] = useState(true);
  const [tempo, setTempo] = useState({ capa: 5, produto: 5, foto: 2.5, final: 4 });
  const [fotosPorProduto, setFotosPorProduto] = useState(3);
  const [semente, setSemente] = useState(1);
  const [fora, setFora] = useState<string[]>([]);
  const [capaFoto, setCapaFoto] = useState<string | null>(null);
  const [visual, setVisual] = useState<Visual>({ fundo1: null, fundo2: null, destaque: null, fonte: "", enfeites: null, estiloPreco: "pilula", moldura: "arredondada", canto: "nenhum", selo: "", semLogo: false, instagram: limparInsta(loja.instagram) });
  const [paginas, setPaginas] = useState<string[]>([]);
  const [formato, setFormato] = useState<"story" | "feed">("story"); // 📐 Story 9:16 ou Feed/carrossel 4:5
  const [copiado, setCopiado] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [video, setVideo] = useState<{ url: string; tipo: string } | null>(null);
  const [gravando, setGravando] = useState<number | null>(null);
  const [postados, setPostados] = useState<string[]>([]);
  const tela = useRef<HTMLCanvasElement>(null);
  const vez = useRef(0);

  // Visual guardado neste aparelho (cores, @, cantinho da MA...)
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(chaveVisual) ?? "null");
      if (v) setVisual((x) => ({ ...x, ...v }));
      setPostados(JSON.parse(localStorage.getItem(`${chaveVisual}:postados`) ?? "[]"));
    } catch {}
  }, [chaveVisual]);
  const mudarVisual = (p: Partial<Visual>) => setVisual((v) => { const n = { ...v, ...p }; try { localStorage.setItem(chaveVisual, JSON.stringify(n)); } catch {} return n; });

  // Trocar de ideia já ajusta tudo (textos, tema, filtros)
  function escolherIdeia(id: string, valorFixo?: number) {
    const i = IDEIAS.find((x) => x.id === id)!;
    setIdeiaId(id); setTitulo(i.titulo); setFrase(i.frase); setFinal(i.final);
    if (valorFixo != null) setValor(valorFixo); else if (i.ate != null) setValor(i.ate);
    setOrdem(i.ordem ?? "aleatorio"); setTemaId(i.tema ?? "loja"); setPreco(i.preco ?? true); setQtd(i.qtd ?? 5); setNota(!!i.nota);
    const col = i.colecaoComNome ? colecoes.find((c) => i.colecaoComNome!.test(c.nome)) : null;
    setOrigem(col ? `col:${col.id}` : i.origem ?? "todos");
    setFora([]); setSemente((s) => s + 1); setVideo(null); setLegendas({});
    mudarVisual({ fundo1: null, fundo2: null, destaque: null, enfeites: null });
  }

  const tema = useMemo<Tema>(() => {
    const b = TEMAS.find((x) => x.id === temaId) ?? TEMAS[0];
    const f: [string, string] = b.id === "loja" ? [loja.cor, escurecer(loja.cor, 0.55)] : b.fundo;
    const novo: [string, string] = [visual.fundo1 ?? f[0], visual.fundo2 ?? visual.fundo1 ?? f[1]];
    const mudou = !!(visual.fundo1 || visual.fundo2) || b.id === "loja";
    return {
      ...b, fundo: novo,
      texto: mudou ? (corDeLeitura(mistura(novo[0], novo[1])) === "#ffffff" ? "#ffffff" : "#1c1917") : b.texto,
      destaque: visual.destaque ?? b.destaque,
      corTitulo: mudou ? undefined : visual.destaque ?? b.corTitulo,
      fonteTitulo: visual.fonte || b.fonteTitulo,
      enfeites: visual.enfeites ?? b.enfeites,
    };
  }, [temaId, loja.cor, visual]);

  // Quais produtos entram
  const candidatos = useMemo(() => {
    let l = produtos.filter((p) => p.fotos.length > 0);
    if (ideia.ate != null) l = l.filter((p) => p.preco != null && p.preco <= valor);
    if (origem === "destaques") l = l.filter((p) => p.destaque);
    if (origem === "promocoes") l = l.filter((p) => p.promo);
    if (origem === "vendidos") l = l.filter((p) => p.vendidos > 0);
    if (origem === "estoque") l = l.filter((p) => (p.estoque ?? 0) > 0);
    if (origem.startsWith("col:")) l = l.filter((p) => p.colecoes.includes(origem.slice(4)));
    const rnd = sorteio(semente * 7919);
    if (ordem === "aleatorio") l = l.map((p) => ({ p, r: rnd() })).sort((a, b) => a.r - b.r).map((x) => x.p);
    if (ordem === "menor") l = [...l].sort((a, b) => (a.preco ?? 0) - (b.preco ?? 0));
    if (ordem === "maior") l = [...l].sort((a, b) => (b.preco ?? 0) - (a.preco ?? 0));
    if (ordem === "vendidos") l = [...l].sort((a, b) => b.vendidos - a.vendidos);
    if (ordem === "novos") l = [...l].sort((a, b) => (b.criado ?? "").localeCompare(a.criado ?? ""));
    return l;
  }, [produtos, ideia.ate, valor, origem, ordem, semente]);
  const escolhidos = candidatos.filter((p) => !fora.includes(p.id)).slice(0, ideia.modo === "esteouaquele" ? Math.max(2, qtd - (qtd % 2)) : qtd);
  const naTela = ideia.ranking ? [...escolhidos].reverse() : escolhidos; // ranking: do 5º ao 1º

  // Legendas sugeridas ("Pra mãe 💐"...) quando a ideia tem
  useEffect(() => {
    if (!ideia.legendas) return;
    setLegendas((l) => { const n = { ...l }; escolhidos.forEach((p, i) => { if (n[p.id] == null) n[p.id] = ideia.legendas![i % ideia.legendas!.length]; }); return n; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ideiaId, escolhidos.map((p) => p.id).join(",")]);

  const cfg: Omit<Config, "capaFoto" | "marca"> & { canto: Canto } = {
    tema, loja: loja.nome, instagram: limparInsta(visual.instagram) || null,
    link: `${site.replace(/^https?:\/\//, "")}/${loja.slug}`, preco, modo: ideia.modo ?? "normal", total, ranking: !!ideia.ranking,
    nota: ideia.nota && nota ? valor : null,
    titulo: textoIdeia(titulo, { valor, loja: loja.nome, qtd: escolhidos.length, alvo: ideia.alvo }),
    frase: textoIdeia(frase, { valor, loja: loja.nome, qtd: escolhidos.length, alvo: ideia.alvo }),
    final: textoIdeia(final, { valor, loja: loja.nome, qtd: escolhidos.length, alvo: ideia.alvo }),
    estiloPreco: visual.estiloPreco, moldura: visual.moldura, legendas, selo: visual.selo, semLogo: visual.semLogo, canto: visual.canto,
  };

  function roteiro(paraVideo: boolean): { cena: Cena; seg: number }[] {
    const r: { cena: Cena; seg: number }[] = [{ cena: { tipo: "capa" }, seg: tempo.capa }];
    const tudo = { cena: { tipo: "tudo" } as Cena, seg: 5 };
    if (junto === "comeco" && cfg.modo !== "esteouaquele") r.push(tudo);
    if (cfg.modo === "esteouaquele") {
      for (let i = 0; i + 1 < naTela.length; i += 2) r.push({ cena: { tipo: "par", a: i, b: i + 1 }, seg: tempo.produto });
    } else {
      naTela.forEach((p, i) => {
        const n = paraVideo && cfg.modo !== "antesdepois" ? Math.max(1, Math.min(fotosPorProduto, p.fotos.length)) : 1;
        const porFoto = Math.max(tempo.foto, tempo.produto / n);
        for (let f = 0; f < n; f++) r.push({ cena: { tipo: "produto", i, foto: f }, seg: porFoto });
        if (cfg.modo === "adivinha") r.push({ cena: { tipo: "produto", i, foto: 0, revelar: true }, seg: 2.5 });
      });
    }
    if (junto === "fim" && cfg.modo !== "esteouaquele") r.push(tudo);
    r.push({ cena: { tipo: "final" }, seg: tempo.final });
    return r;
  }
  const duracao = roteiro(true).reduce((s, x) => s + x.seg, 0);

  async function preparar() {
    await document.fonts.load(`800 90px ${tema.fonteTitulo}`).catch(() => null);
    const [logo, capa, ma] = await Promise.all([carregar(loja.logo_url), carregar(capaFoto), carregar(visual.canto !== "nenhum" ? "/icones/icone-192.png" : null)]);
    const urls = [...new Set(naTela.flatMap((p) => p.fotos.slice(0, 4)))];
    const fotos = new Map(await Promise.all(urls.map(async (u) => [u, await carregar(u)] as const)));
    const config: Config = { ...cfg, capaFoto: capa, marca: { img: ma, canto: visual.canto } };
    return { logo, fotos, config };
  }

  // Imagens: redesenha sozinho quando muda algo
  useEffect(() => {
    const minha = ++vez.current;
    const t = setTimeout(async () => {
      setGerando(true);
      const { logo, fotos, config } = await preparar();
      const saida: string[] = [];
      roteiro(false).forEach(({ cena }, k) => {
        const c = document.createElement("canvas"); c.width = L; c.height = A;
        desenharCena(c.getContext("2d")!, cena, 1, config, naTela, fotos, logo, 100 + k * 31);
        if (formato === "feed") {
          const f = document.createElement("canvas"); f.width = L; f.height = A_FEED;
          paraFeed(f.getContext("2d")!, c, config.tema, 100 + k * 31);
          saida.push(f.toDataURL("image/jpeg", 0.9));
        } else saida.push(c.toDataURL("image/jpeg", 0.9));
      });
      if (minha === vez.current) { setPaginas(saida); setGerando(false); }
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(cfg), naTela.map((p) => p.id).join(","), junto, tempo, fotosPorProduto, capaFoto, formato]);

  async function gravarVideo() {
    if (typeof MediaRecorder === "undefined") return alert("Este navegador não grava vídeo. Use o Chrome.");
    setVideo(null); setGravando(0);
    const { logo, fotos, config } = await preparar();
    const c = tela.current!; c.width = L; c.height = formato === "feed" ? A_FEED : A;
    const ctx = c.getContext("2d")!;
    // Feed 4:5: desenha o Story numa tela escondida e encaixa no quadro do feed
    const story = document.createElement("canvas"); story.width = L; story.height = A;
    const sctx = formato === "feed" ? story.getContext("2d")! : ctx;
    const tipo = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "video/webm";
    const gravador = new MediaRecorder(c.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 8_000_000 });
    const partes: Blob[] = [];
    gravador.ondataavailable = (e) => e.data.size && partes.push(e.data);
    const fim = new Promise<void>((ok) => (gravador.onstop = () => ok()));
    const cenas = roteiro(true);
    const totalMs = cenas.reduce((s, x) => s + x.seg, 0) * 1000;
    gravador.start();
    const inicio = performance.now();
    await new Promise<void>((ok) => {
      const quadro = (agora: number) => {
        const t = agora - inicio;
        let acc = 0, k = 0;
        while (k < cenas.length - 1 && t > acc + cenas[k].seg * 1000) { acc += cenas[k].seg * 1000; k++; }
        const dentro = Math.min(1, (t - acc) / (cenas[k].seg * 1000));
        desenharCena(sctx, cenas[k].cena, dentro, config, naTela, fotos, logo, 100 + k * 31);
        if (formato === "feed") paraFeed(ctx, story, config.tema, 100 + k * 31);
        const resta = cenas[k].seg * 1000 - (t - acc);
        if (resta < 300 && k < cenas.length - 1) { ctx.fillStyle = `rgba(0,0,0,${(1 - resta / 300) * 0.6})`; ctx.fillRect(0, 0, L, c.height); }
        setGravando(Math.min(100, Math.round((t / totalMs) * 100)));
        if (t < totalMs) requestAnimationFrame(quadro); else ok();
      };
      requestAnimationFrame(quadro);
    });
    gravador.stop(); await fim;
    setVideo({ url: URL.createObjectURL(new Blob(partes, { type: tipo })), tipo });
    setGravando(null);
  }

  const nomeBase = `${loja.slug}-${ideia.id}${formato === "feed" ? "-feed" : ""}`;
  const legenda = legendaPronta({ ideia, titulo: cfg.titulo, frase: cfg.frase, final: cfg.final, loja: loja.nome, instagram: cfg.instagram, link: cfg.link, produtos: naTela, preco });
  async function compartilharImagens() {
    const arquivos = await Promise.all(paginas.map(async (u, i) => new File([await (await fetch(u)).blob()], `${nomeBase}-${i + 1}.jpg`, { type: "image/jpeg" })));
    if (navigator.canShare?.({ files: arquivos })) await navigator.share({ files: arquivos }).catch(() => {});
    else arquivos.forEach((f, i) => setTimeout(() => { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); }, i * 350));
  }
  async function compartilharVideo() {
    if (!video) return;
    const ext = video.tipo.includes("mp4") ? "mp4" : "webm";
    const f = new File([await (await fetch(video.url)).blob()], `${nomeBase}.${ext}`, { type: video.tipo.split(";")[0] });
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }).catch(() => {});
    else { const a = document.createElement("a"); a.href = video.url; a.download = f.name; a.click(); }
  }

  // 🗓️ Planejamento do mês (datas, ideias de produto e posts da época)
  const [mesVer, setMesVer] = useState(() => new Date().getMonth());
  const [listaCopiada, setListaCopiada] = useState(false);
  const mes = MESES[mesVer];
  // 📅 Calendário: próximos 7 dias
  const dias = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() + k); return d; });
  const chaveDia = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const marcarPostado = (k: string) => setPostados((p) => { const n = p.includes(k) ? p.filter((x) => x !== k) : [...p, k].slice(-60); try { localStorage.setItem(`${chaveVisual}:postados`, JSON.stringify(n)); } catch {} return n; });

  const cor = loja.cor;
  const caixa = "rounded-xl border bg-white px-3 py-2 text-sm text-stone-900";
  const marcado = (on: boolean) => (on ? { background: cor, color: "#fff", borderColor: cor } : {});
  const chip = "rounded-full border px-3 py-1 text-xs font-semibold";
  const naoEscolhidos = candidatos.filter((p) => !escolhidos.includes(p));

  return (
    <div className="space-y-4 text-stone-900">
      {/* 🗓️ Planejamento do mês */}
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="flex-1 font-bold">🗓️ Planejamento do mês</h2>
          <button type="button" onClick={() => setMesVer((x) => (x + 11) % 12)} className="rounded-full border px-3 py-1 text-sm" aria-label="Mês anterior">←</button>
          <b className="min-w-[8rem] text-center">{mes.emoji} {mes.nome}</b>
          <button type="button" onClick={() => setMesVer((x) => (x + 1) % 12)} className="rounded-full border px-3 py-1 text-sm" aria-label="Próximo mês">→</button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-xl bg-stone-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide opacity-60">📌 Datas do mês</p>
            <ul className="mt-1 space-y-0.5 text-sm">{mes.datas.map((d) => <li key={d}>• {d}</li>)}</ul>
          </div>
          <div className="rounded-xl bg-stone-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide opacity-60">💡 Produtos para lançar</p>
            <ul className="mt-1 space-y-0.5 text-sm">{mes.produtos.map((p) => <li key={p}>• {p}</li>)}</ul>
            <button type="button" onClick={() => { navigator.clipboard.writeText(`Ideias de produtos para ${mes.nome}:\n${mes.produtos.map((p) => `- ${p}`).join("\n")}`).then(() => { setListaCopiada(true); setTimeout(() => setListaCopiada(false), 1500); }, () => {}); }}
              className="mt-2 rounded-full border bg-white px-3 py-1 text-xs font-semibold">{listaCopiada ? "✓ Copiado!" : "📋 Copiar lista"}</button>
            <p className="mt-1 text-[11px] opacity-60">Dica: crie uma coleção com o nome da data (ex.: “Verão”, “Dia dos Pais”) e os posts já puxam os produtos dela.</p>
          </div>
          <div className="rounded-xl bg-stone-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide opacity-60">📲 Posts prontos da época</p>
            <div className="mt-1 grid gap-1.5">
              {mes.ideias.map((id) => { const i = IDEIAS.find((x) => x.id === id); if (!i) return null; return (
                <button key={id} type="button" onClick={() => { escolherIdeia(id); document.getElementById("gerador-previa")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
                  className="flex items-center gap-2 rounded-lg border bg-white px-2 py-1.5 text-left text-xs" style={ideiaId === id ? { borderColor: cor, background: `${cor}12` } : {}}>
                  <span className="text-lg">{i.emoji}</span><span className="flex-1"><b className="block">{i.nome}</b><span className="opacity-60">{i.dica}</span></span><span className="font-bold" style={{ color: cor }}>Fazer →</span>
                </button>
              ); })}
            </div>
          </div>
        </div>
      </section>

      {/* 📅 Calendário de posts */}
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-2 font-bold">📅 Um Story por dia — sugestões da semana</h2>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {dias.map((d, k) => {
            const s = ideiaDoDia(d), i = IDEIAS.find((x) => x.id === s.ideia)!, chave = chaveDia(d), feito = postados.includes(chave);
            return (
              <div key={chave} className="min-w-[9.5rem] rounded-xl border p-2 text-xs" style={k === 0 ? { borderColor: cor, background: `${cor}0d` } : {}}>
                <b className="block">{k === 0 ? "Hoje" : `${DIAS_SEMANA[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`}</b>
                <span className="block min-h-[2.5em]">{i.emoji} {i.nome.replace("R$ X", s.valor ? `R$ ${s.valor}` : "R$ X")}</span>
                <div className="mt-1 flex gap-1">
                  <button type="button" onClick={() => escolherIdeia(s.ideia, s.valor)} className="flex-1 rounded-lg px-2 py-1 font-semibold text-white" style={{ background: cor }}>Fazer</button>
                  <button type="button" onClick={() => marcarPostado(chave)} title="Marcar como postado" className="rounded-lg border px-2 py-1" style={feito ? { background: "#dcfce7", borderColor: "#86efac" } : {}}>{feito ? "✅" : "☐"}</button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div id="gerador-previa" className="grid scroll-mt-4 gap-4 lg:grid-cols-[25rem_minmax(0,1fr)]">
        <aside className="min-w-0 space-y-4">
          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="mb-2 font-bold">1. Ideia (trend)</h2>
            <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
              {GRUPOS.map((g) => (
                <div key={g}>
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-wide opacity-50">{g}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {IDEIAS.filter((i) => i.grupo === g).map((i) => (
                      <button key={i.id} type="button" onClick={() => escolherIdeia(i.id)} title={i.dica} className="rounded-xl border p-2 text-left text-xs" style={ideiaId === i.id ? { borderColor: cor, background: `${cor}12` } : {}}>
                        <span className="text-lg">{i.emoji}</span><b className="block leading-tight">{i.nome}</b><span className="opacity-60">{i.dica}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2 rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="font-bold">2. Produtos</h2>
            {ideia.ate != null && (
              <div className="flex flex-wrap items-center gap-1.5 text-sm">
                <span className="font-semibold">Até</span>
                {[2, 5, 10, 20, 30, 50, 100, 200].map((v) => <button key={v} type="button" onClick={() => { setValor(v); setFora([]); }} className={chip} style={marcado(valor === v)}>R$ {v}</button>)}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <select className={caixa} value={origem} onChange={(e) => { setOrigem(e.target.value as Origem); setFora([]); }} aria-label="De onde">
                <option value="todos">📦 Todos</option><option value="destaques">⭐ Destaques</option><option value="promocoes">🏷️ Promoções</option><option value="vendidos">🔥 Mais vendidos</option><option value="novos">🆕 Novidades</option><option value="estoque">📦 Com estoque</option>
                {colecoes.map((c) => <option key={c.id} value={`col:${c.id}`}>✨ {c.nome}</option>)}
              </select>
              <select className={caixa} value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)} aria-label="Ordem">
                <option value="aleatorio">🎲 Aleatório</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option><option value="vendidos">Mais vendidos</option><option value="novos">Mais novos</option>
              </select>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold">Quantos:</span>
              {[3, 4, 5, 6, 8].map((n) => <button key={n} type="button" onClick={() => setQtd(n)} className="h-8 w-8 rounded-full border text-xs font-bold" style={marcado(qtd === n)}>{n}</button>)}
              <button type="button" onClick={() => { setSemente((s) => s + 1); setFora([]); setOrdem("aleatorio"); }} className="ml-auto rounded-full border px-3 py-1 text-xs font-semibold">🎲 Sortear</button>
            </div>
            <ul className="space-y-1.5">
              {escolhidos.map((p, i) => (
                <li key={p.id} className="rounded-xl border p-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <b className="w-4 text-center">{i + 1}</b>
                    <img src={p.fotos[0]} alt="" className="h-9 w-9 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1 truncate">{p.nome}<span className="block opacity-60">{p.preco != null ? fmt(p.preco) : "sob consulta"} · {p.fotos.length} foto{p.fotos.length > 1 ? "s" : ""}</span></span>
                    <button type="button" onClick={() => setFora((f) => [...f, p.id])} title="Trocar por outro" className="rounded-lg border px-2 py-1">🔄</button>
                  </div>
                  <input value={legendas[p.id] ?? ""} onChange={(e) => setLegendas((l) => ({ ...l, [p.id]: e.target.value }))} maxLength={36} placeholder="Legenda em cima (opcional): Pra mãe 💐"
                    className="mt-1 w-full rounded-lg border bg-white px-2 py-1" />
                </li>
              ))}
            </ul>
            {escolhidos.length === 0 && <p className="text-sm text-amber-700">Nenhum produto com foto nesse filtro 😕 Tente outro valor ou “Todos”.</p>}
            {naoEscolhidos.length > 0 && (
              <select className={`${caixa} w-full`} value="" onChange={(e) => { const id = e.target.value; setFora((f) => [...f.filter((x) => x !== id), ...escolhidos.slice(-1).map((p) => p.id)]); }}>
                <option value="">➕ Colocar outro produto no lugar do último…</option>
                {naoEscolhidos.slice(0, 80).map((p) => <option key={p.id} value={p.id}>{p.nome}{p.preco != null ? ` · ${fmt(p.preco)}` : ""}</option>)}
              </select>
            )}
          </section>

          <section className="space-y-2 rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="font-bold">3. Textos</h2>
            <label className="block text-xs font-semibold">Título da abertura<input className={`${caixa} mt-1 w-full`} value={titulo} onChange={(e) => setTitulo(e.target.value)} /></label>
            <label className="block text-xs font-semibold">Frase<input className={`${caixa} mt-1 w-full`} value={frase} onChange={(e) => setFrase(e.target.value)} /></label>
            <label className="block text-xs font-semibold">Frase final<input className={`${caixa} mt-1 w-full`} value={final} onChange={(e) => setFinal(e.target.value)} /></label>
            <label className="block text-xs font-semibold">@ do Instagram<input className={`${caixa} mt-1 w-full`} value={visual.instagram} onChange={(e) => mudarVisual({ instagram: e.target.value })} placeholder="vitraforma" /></label>
            <p className="text-[11px] opacity-60">Nos textos dá para usar {"{valor}"}, {"{loja}"}, {"{qtd}"} e {"{dias}"} (dias até o Natal).</p>
          </section>

          <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="font-bold">4. Visual</h2>
            <select className={`${caixa} w-full`} value={temaId} onChange={(e) => { setTemaId(e.target.value); mudarVisual({ fundo1: null, fundo2: null, destaque: null, enfeites: null }); }} aria-label="Tema">
              {TEMAS.map((t) => <option key={t.id} value={t.id}>{t.emoji} {t.nome}</option>)}
            </select>
            <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
              <label className="flex flex-col gap-1">Fundo cima<input type="color" value={tema.fundo[0]} onChange={(e) => mudarVisual({ fundo1: e.target.value })} className="h-9 w-full cursor-pointer rounded-lg border" /></label>
              <label className="flex flex-col gap-1">Fundo baixo<input type="color" value={tema.fundo[1]} onChange={(e) => mudarVisual({ fundo2: e.target.value })} className="h-9 w-full cursor-pointer rounded-lg border" /></label>
              <label className="flex flex-col gap-1">Destaque<input type="color" value={tema.destaque} onChange={(e) => mudarVisual({ destaque: e.target.value })} className="h-9 w-full cursor-pointer rounded-lg border" /></label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[[loja.cor, escurecer(loja.cor, 0.55)], ["#8b1a1a", "#3d0808"], ["#1b5e3a", "#06281a"], ["#ff9ec7", "#ff6fa8"], ["#efe7ff", "#dff7ef"], ["#ffffff", "#f4f1ec"], ["#161616", "#000000"], ["#0b1a3a", "#020617"]].map(([a, b]) => (
                <button key={a + b} type="button" onClick={() => mudarVisual({ fundo1: a, fundo2: b })} className="h-7 w-7 rounded-full border-2 border-white shadow" style={{ background: `linear-gradient(${a}, ${b})` }} aria-label="Usar estas cores" />
              ))}
              {(visual.fundo1 || visual.destaque) && <button type="button" onClick={() => mudarVisual({ fundo1: null, fundo2: null, destaque: null })} className="rounded-full border px-2 text-xs">↺ do tema</button>}
            </div>
            <label className="block text-xs font-semibold">Fonte do título
              <select className={`${caixa} mt-1 w-full`} value={visual.fonte} onChange={(e) => mudarVisual({ fonte: e.target.value })}>{FONTES_TITULO.map((f) => <option key={f.nome} value={f.familia}>{f.nome}</option>)}</select>
            </label>
            <div>
              <p className="text-xs font-semibold">Enfeites</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {ENFEITES.map((e) => { const on = tema.enfeites.includes(e.id); return <button key={e.id} type="button" onClick={() => mudarVisual({ enfeites: on ? tema.enfeites.filter((x) => x !== e.id) : [...tema.enfeites, e.id] })} className="rounded-full border px-2 py-0.5 text-[11px]" style={marcado(on)}>{e.nome}</button>; })}
                <button type="button" onClick={() => mudarVisual({ enfeites: [] })} className="rounded-full border px-2 py-0.5 text-[11px]">🚫 Nenhum</button>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold">Estilo do preço</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {([["pilula", "💊 Pílula"], ["etiqueta", "🏷️ Etiqueta"], ["nota", "💵 Nota de dinheiro"], ["selo", "💥 Selo"]] as [EstiloPreco, string][]).map(([k, r]) => <button key={k} type="button" onClick={() => mudarVisual({ estiloPreco: k })} className={chip} style={marcado(visual.estiloPreco === k)}>{r}</button>)}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold">Moldura das fotos</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {([["arredondada", "▢ Arredondada"], ["polaroid", "📸 Polaroid"], ["circulo", "◯ Círculo"], ["sem", "Sem borda"]] as [Moldura, string][]).map(([k, r]) => <button key={k} type="button" onClick={() => mudarVisual({ moldura: k })} className={chip} style={marcado(visual.moldura === k)}>{r}</button>)}
              </div>
            </div>
            {ideia.nota && (
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={nota} onChange={(e) => setNota(e.target.checked)} /> 💵 Nota de R$ {valor} na capa <span className="text-lg">{NOTAS[valor]?.bicho ?? ""}</span></label>
            )}
            <div className="rounded-xl border border-dashed p-2 text-xs">
              <b>📷 Foto própria na capa</b> <span className="opacity-60">(ex.: a mão segurando a nota — a trend original!)</span>
              <div className="mt-1 flex items-center gap-2">
                <label className="cursor-pointer rounded-lg border bg-white px-3 py-1.5 font-semibold">Escolher foto<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setCapaFoto(URL.createObjectURL(f)); }} /></label>
                {capaFoto && <button type="button" onClick={() => setCapaFoto(null)} className="text-red-600">Tirar foto</button>}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!visual.semLogo} onChange={(e) => mudarVisual({ semLogo: !e.target.checked })} /> Logo da loja ({loja.nome})</label>
            <label className="block text-xs font-semibold">Selo da MA Online Store (cantinho)
              <select className={`${caixa} mt-1 w-full`} value={visual.canto} onChange={(e) => mudarVisual({ canto: e.target.value as Canto })}>
                <option value="nenhum">Não mostrar</option><option value="ie">↙ Inferior esquerdo</option><option value="id">↘ Inferior direito</option><option value="se">↖ Superior esquerdo</option><option value="sd">↗ Superior direito</option>
              </select>
            </label>
            <label className="block text-xs font-semibold">Selo de texto embaixo (opcional)<input className={`${caixa} mt-1 w-full`} value={visual.selo} maxLength={40} onChange={(e) => mudarVisual({ selo: e.target.value })} placeholder="Feito em Três Rios 💜" /></label>
            <div className="grid grid-cols-2 gap-1 text-sm">
              <label className="flex items-center gap-1"><input type="checkbox" checked={preco} onChange={(e) => setPreco(e.target.checked)} /> 💲 Com preço</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={total} onChange={(e) => setTotal(e.target.checked)} disabled={!preco} /> Soma de tudo</label>
            </div>
            <label className="block text-xs font-semibold">“Todos juntos”
              <select className={`${caixa} mt-1 w-full`} value={junto} onChange={(e) => setJunto(e.target.value as typeof junto)}>
                <option value="fim">No final (um por um e depois tudo)</option><option value="comeco">No começo (tudo e depois um por um)</option><option value="nao">Não mostrar</option>
              </select>
            </label>
          </section>

          <section className="space-y-2 rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="font-bold">5. Tempo do vídeo</h2>
            {([["capa", "Abertura"], ["produto", "Cada produto"], ["foto", "Cada foto (mín.)"], ["final", "Final"]] as [keyof typeof tempo, string][]).map(([k, r]) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <span className="w-32">{r}</span>
                <input type="range" min={1.5} max={8} step={0.5} value={tempo[k]} onChange={(e) => setTempo({ ...tempo, [k]: Number(e.target.value) })} className="flex-1" style={{ accentColor: cor }} />
                <b className="w-10 text-right">{tempo[k]}s</b>
              </label>
            ))}
            <label className="flex items-center gap-2 text-sm"><span className="w-32">Fotos por produto</span>
              {[1, 2, 3, 4].map((n) => <button key={n} type="button" onClick={() => setFotosPorProduto(n)} className="h-8 w-8 rounded-full border text-xs font-bold" style={marcado(fotosPorProduto === n)}>{n}</button>)}
            </label>
            <p className="text-xs opacity-60">⏱️ Vídeo com <b>{Math.round(duracao)} s</b> {duracao > 60 ? "— o Story corta em 60 s; tire produtos ou fotos (no Reels pode)." : ""}</p>
          </section>
        </aside>

        <main className="min-w-0">
          <div className="sticky top-2 z-10 mb-3 space-y-2 rounded-2xl bg-white/95 p-3 shadow backdrop-blur">
            <div className="flex flex-wrap items-center gap-1 text-xs font-semibold">
              <span className="mr-1">📐 Formato:</span>
              <button type="button" onClick={() => setFormato("story")} className="rounded-full border px-3 py-1" style={marcado(formato === "story")}>📱 Story / Reels (9:16)</button>
              <button type="button" onClick={() => setFormato("feed")} className="rounded-full border px-3 py-1" style={marcado(formato === "feed")}>🖼️ Feed e carrossel (4:5)</button>
            </div>
            <b className="block text-sm">{gerando ? "⏳ Desenhando..." : gravando != null ? `🎬 Gravando o vídeo... ${gravando}%` : `✅ ${paginas.length} imagens prontas`}</b>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={!paginas.length || gerando || gravando != null} onClick={compartilharImagens} className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">🖼️ Enviar/baixar imagens</button>
              <button type="button" disabled={!escolhidos.length || gravando != null} onClick={gravarVideo} className="rounded-full px-4 py-2 text-sm font-semibold text-white disabled:opacity-40" style={{ background: cor }}>🎬 Gerar vídeo ({Math.round(duracao)} s)</button>
              {video && <button type="button" onClick={compartilharVideo} className="rounded-full border px-4 py-2 text-sm font-semibold">📲 Enviar/baixar vídeo</button>}
            </div>
            {gravando != null && <p className="text-xs opacity-70">Deixe esta aba aberta enquanto grava (o vídeo é gravado em tempo real).</p>}
            {video && !video.tipo.includes("mp4") && <p className="text-xs opacity-60">Saiu em .webm. Para o Instagram, gere pelo Chrome atualizado (sai em .mp4) ou converta no CapCut.</p>}
          </div>
          <div className={`mb-3 overflow-hidden rounded-2xl bg-black ${gravando != null || video ? "" : "hidden"}`}>
            {video && gravando == null && <video src={video.url} controls playsInline className="mx-auto max-h-[70vh]" />}
            <canvas ref={tela} className={`mx-auto max-h-[70vh] w-auto ${gravando != null ? "" : "hidden"}`} style={{ aspectRatio: formato === "feed" ? "4 / 5" : "9 / 16" }} />
          </div>
          {formato === "feed" && <p className="mb-2 rounded-xl bg-amber-50 p-2 text-xs text-amber-900">🖼️ <b>Carrossel:</b> no Instagram, toque em ＋ → Publicação → selecione várias fotos (até 20) na ordem 1, 2, 3...</p>}
          <section className="mb-3 rounded-2xl bg-white p-3 text-stone-900 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <b className="text-sm">✍️ Legenda pronta (com hashtags)</b>
              <button type="button" onClick={() => { navigator.clipboard.writeText(legenda).catch(() => {}); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }} className="rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: cor }}>{copiado ? "✓ Copiada!" : "📋 Copiar legenda"}</button>
            </div>
            <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl bg-stone-50 p-2 font-sans text-xs">{legenda}</pre>
          </section>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {paginas.map((u, i) => (
              <a key={i} href={u} download={`${nomeBase}-${i + 1}.jpg`} className="relative overflow-hidden rounded-xl shadow-md" style={{ opacity: gerando ? 0.5 : 1 }}>
                <img src={u} alt={`Cena ${i + 1}`} className="w-full" />
                <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">{i + 1}</span>
              </a>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
