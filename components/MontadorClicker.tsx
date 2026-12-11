"use client";
// =====================================================================
// 🖐️ MONTE SEU CLICKER — a tela do cliente (clicker de teclas)
//   🌟 Clicker do mês · ⚡ kits prontos · 🧩 quiz · 🎁 Surpreenda-me
//   modelo da base → quantas teclas → cor da base → cada tecla
//   (lisa, letra ou desenho + cor) → complementos → quantidade
//   → prévia ao vivo → orçamento → sacola / WhatsApp.
//   Atalhos: ✍️ escrever uma palavra (vira uma tecla por letra) e
//   🎨 mesma cor em todas. 🎉 Vários nomes = lembrancinhas.
// As opções vêm do painel ("🖐️ Monte seu clicker").
// =====================================================================
import QuizClicker from "@/components/QuizClicker";
import RankingMontados from "@/components/RankingMontados";
import { useEffect, useMemo, useRef, useState } from "react";
import { adicionarAoCarrinho } from "@/lib/carrinho";
import { formatarPreco } from "@/lib/formato";
import { linkWhatsApp } from "@/lib/whatsapp";
import { capDeLetra, coresDaPeca, descontoQtd, limparLegenda, orcamento, type Escolha, type KeycapMontador, type Montador, type Tecla } from "@/lib/montador";
import PreviaClicker, { escura, type TeclaPrevia } from "@/components/PreviaClicker";

const VAZIA: Escolha = { baseId: null, corBase: null, teclas: [], complementos: {}, kitId: null, quantidade: 1, nomes: [], corDesejada: "" };
type Salva = { id: string; nome: string; escolha: Escolha; data: string };

export default function MontadorClicker({ m, loja }: { m: Montador; loja: { slug: string; nome: string; cor: string; whatsapp: string | null } }) {
  const bases = m.bases.filter((b) => b.ativa);
  const caps = m.keycaps.filter((k) => k.ativa);
  const complementos = m.complementos.filter((c) => c.ativa);
  const letraCap = capDeLetra(m);
  const primeiraCor = m.cores.find((c) => c.ativa)?.id ?? null;

  const [e, setE] = useState<Escolha>(VAZIA);
  const [sel, setSel] = useState(0); // tecla que está sendo editada
  const [palavra, setPalavra] = useState("");
  const [aviso, setAviso] = useState("");
  const [variosNomes, setVariosNomes] = useState(false);
  const [salvas, setSalvas] = useState<Salva[]>([]);
  const [surpresa, setSurpresa] = useState({ aberta: false, nome: "", cores: "" });
  const previa = useRef<HTMLDivElement>(null);
  const cor = loja.cor;
  const chaveSalvas = `montagens-teclas:${loja.slug}`;

  useEffect(() => { try { setSalvas(JSON.parse(localStorage.getItem(chaveSalvas) ?? "[]")); } catch {} }, [chaveSalvas]);
  const guardarSalvas = (l: Salva[]) => { setSalvas(l); try { localStorage.setItem(chaveSalvas, JSON.stringify(l)); } catch {} };

  const o = useMemo(() => orcamento(m, { ...e, nomes: variosNomes ? e.nomes : [] }), [m, e, variosNomes]);
  const base = o.base;
  const coresBase = base ? coresDaPeca(m, base.cores) : [];
  const hex = (id: string | null) => m.cores.find((c) => c.id === id)?.hex ?? null;
  const nomeCor = (id: string | null) => m.cores.find((c) => c.id === id)?.nome ?? "";
  const capDe = (id: string) => m.keycaps.find((k) => k.id === id) ?? null;
  const kitsAtivos = m.kits.filter((k) => k.ativo && m.bases.some((b) => b.id === k.baseId && b.ativa));
  const doMes = kitsAtivos.find((k) => k.doMes);
  const corPadraoTecla = (cap: KeycapMontador | null, atual: string | null) => {
    const cs = cap ? coresDaPeca(m, cap.cores) : [];
    return cs.some((c) => c.id === atual) ? atual : cs[0]?.id ?? primeiraCor;
  };

  // Teclas para a prévia (cor + o que aparece em cima)
  const legendaDe = (tc: Tecla) => { const cap = capDe(tc.capId); return !cap ? "" : cap.tipo === "letra" ? tc.legenda : cap.tipo === "desenho" ? cap.simbolo : ""; };
  const paraPrevia = (teclas: Tecla[]): TeclaPrevia[] => teclas.map((tc) => ({ cor: hex(tc.cor) ?? "#eeeeee", legenda: legendaDe(tc) }));
  const teclasDaPrevia: Tecla[] = variosNomes && o.nomes[0] && letraCap
    ? o.nomes[0].slice(0, base?.maxTeclas ?? 10).split("").map((ch) => ({ capId: letraCap.id, cor: e.teclas[0]?.cor ?? primeiraCor, legenda: ch }))
    : e.teclas;
  const exemploLisas = (corId: string | null, n = 3): TeclaPrevia[] => Array.from({ length: n }, () => ({ cor: hex(corId) ?? "#eeeeee" }));

  function escolherBase(id: string) {
    const b = m.bases.find((x) => x.id === id)!;
    const cores = coresDaPeca(m, b.cores);
    setE((x) => {
      const capInicial = caps[0] ?? null;
      const corBaseNova = cores.some((c) => c.id === x.corBase) ? x.corBase : cores[0]?.id ?? null;
      // teclas começam numa cor diferente da base (para dar para ver)
      const corTecla = (capInicial ? coresDaPeca(m, capInicial.cores) : []).find((c) => c.id !== corBaseNova)?.id ?? corPadraoTecla(capInicial, null);
      let teclas = x.teclas.length ? x.teclas : Array.from({ length: Math.max(b.minTeclas, Math.min(3, b.maxTeclas)) }, () => ({ capId: capInicial?.id ?? "", cor: corTecla, legenda: "" }));
      teclas = teclas.slice(0, b.maxTeclas);
      while (teclas.length < b.minTeclas) teclas = [...teclas, { ...teclas[teclas.length - 1], legenda: "" }];
      return { ...x, baseId: id, kitId: null, teclas, corBase: cores.some((c) => c.id === x.corBase) ? x.corBase : cores[0]?.id ?? null };
    });
    setSel(0);
  }
  function mudarN(n: number) {
    if (!base) return;
    const alvo = Math.max(base.minTeclas, Math.min(base.maxTeclas, n));
    setE((x) => {
      let teclas = x.teclas.slice(0, alvo);
      const ultima = teclas[teclas.length - 1] ?? { capId: caps[0]?.id ?? "", cor: primeiraCor, legenda: "" };
      while (teclas.length < alvo) teclas = [...teclas, { ...ultima, legenda: "" }];
      return { ...x, teclas, kitId: null };
    });
    setSel((s) => Math.min(s, alvo - 1));
    setAviso("");
  }
  function mudarTecla(i: number, parte: Partial<Tecla>) {
    setE((x) => ({ ...x, kitId: null, teclas: x.teclas.map((tc, j) => (j === i ? { ...tc, ...parte } : tc)) }));
  }
  function escolherModelo(i: number, cap: KeycapMontador) {
    const atual = e.teclas[i];
    mudarTecla(i, { capId: cap.id, cor: corPadraoTecla(cap, atual?.cor ?? null), legenda: cap.tipo === "letra" ? (atual?.legenda || "A") : "" });
  }
  function corEmTodas(corId: string) {
    setE((x) => ({ ...x, kitId: null, teclas: x.teclas.map((tc) => ({ ...tc, cor: coresDaPeca(m, capDe(tc.capId)?.cores ?? []).some((c) => c.id === corId) ? corId : tc.cor })) }));
  }
  function copiarParaTodas(i: number) {
    const modelo = e.teclas[i];
    if (!modelo) return;
    setE((x) => ({ ...x, kitId: null, teclas: x.teclas.map((tc) => ({ ...modelo, legenda: capDe(modelo.capId)?.tipo === "letra" ? tc.legenda || modelo.legenda : "" })) }));
    setAviso("✨ Todas as teclas ficaram iguais a esta.");
  }
  function escreverPalavra() {
    if (!base || !letraCap) return;
    const letras = limparLegenda(palavra.replace(/\s+/g, ""), 40).split("");
    if (!letras.length) return setAviso("Digite uma palavra ou nome 😉");
    const usadas = letras.slice(0, base.maxTeclas);
    const corLetras = e.teclas.find((tc) => capDe(tc.capId)?.tipo === "letra")?.cor ?? corPadraoTecla(letraCap, e.teclas[0]?.cor ?? null);
    setE((x) => ({ ...x, kitId: null, teclas: usadas.map((ch) => ({ capId: letraCap.id, cor: corLetras, legenda: ch })) }));
    setSel(0);
    setAviso(letras.length > base.maxTeclas ? `Essa base aguenta até ${base.maxTeclas} teclas: ficou “${usadas.join("")}”.` : `✍️ Pronto: ${usadas.length} teclas escrevendo “${usadas.join("")}”.`);
  }
  function usarKit(id: string) {
    const k = m.kits.find((x) => x.id === id);
    const b = k && m.bases.find((x) => x.id === k.baseId);
    if (!k || !b) return;
    const cores = coresDaPeca(m, b.cores);
    setVariosNomes(false);
    setE({ ...VAZIA, baseId: b.id, corBase: cores.some((c) => c.id === k.corBase) ? k.corBase! : cores[0]?.id ?? null, teclas: k.teclas.filter((tc) => capDe(tc.capId)).map((tc) => ({ ...tc })), kitId: k.id });
    setSel(0);
    setAviso(`✨ ${k.nome} escolhido! Pode mudar o que quiser.`);
    document.getElementById("passo-previa")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // Texto de cada parte (vai no pedido e no WhatsApp)
  const descreverTecla = (tc: Tecla) => { const cap = capDe(tc.capId); return `${nomeCor(tc.cor)} ${cap?.tipo === "letra" ? `“${tc.legenda}”` : cap?.tipo === "desenho" ? cap.nome.toLowerCase() : "lisa"}`; };
  const extras = () => [
    !o.nomes.length && e.teclas.length > 0 && `Teclas (esq. → dir.): ${e.teclas.map(descreverTecla).join(" | ")}`,
    e.corDesejada?.trim() && `Cor desejada: ${e.corDesejada.trim()} (confirmar disponibilidade)`,
    o.qtd > 1 && `Quantidade: ${o.qtd} unidades`,
  ].filter(Boolean) as string[];

  function adicionar() {
    if (!base) return setAviso("Escolha o modelo da base primeiro 👆");
    if (variosNomes && !o.nomes.length) return setAviso("Escreva pelo menos um nome 🎉");
    const unit = Math.round((o.total / o.qtd) * 100) / 100;
    adicionarAoCarrinho(loja.slug, {
      chave: `clicker|unico|${Date.now()}`, produtoId: "",
      nome: `🖐️ ${o.kit ? o.kit.nome : `${m.marca}: ${base.nome} ${o.nomes.length ? "com nome" : `${o.teclas} ${o.teclas === 1 ? "tecla" : "teclas"}`}`}`,
      opcao: o.nomes.length ? "Lembrancinhas com nome" : "Clicker montado",
      cor: nomeCor(e.corBase) || null, tamanho: null,
      preco: unit, quantidade: o.qtd, prazo: o.sobEncomenda ? "sob encomenda" : null, foto: base.foto ?? null,
      observacao: [o.linhas.map((l) => `${l.codigo} ${l.nome}${l.cor ? ` (${l.cor})` : ""} ${l.qtd}x`).join(" + "), ...extras(), o.desconto ? `desconto ${o.pct}%` : ""].filter(Boolean).join(" · "),
    });
    window.dispatchEvent(new Event("abrir-carrinho"));
    setAviso("🛒 Foi para a sacola! Quer montar outro? É só mudar as escolhas.");
  }
  function whatsapp() {
    if (!base) return setAviso("Escolha o modelo da base primeiro 👆");
    const msg = [`Olá! Quero este clicker (${m.marca}):`, ...(o.kit ? [`Kit: ${o.kit.nome}`] : []),
      ...o.linhas.map((l) => `• ${l.codigo} ${l.nome}${l.cor ? ` · ${l.cor}` : ""} · ${l.qtd}x`), ...extras(),
      ...(o.desconto ? [`Desconto (${o.pct}%): -${formatarPreco(o.desconto)}`] : []), `Total estimado: ${formatarPreco(o.total)}`].join("\n");
    window.open(linkWhatsApp(loja.whatsapp, msg), "_blank");
  }
  function pedirSurpresa() {
    adicionarAoCarrinho(loja.slug, {
      chave: `clicker|unico|surpresa-${Date.now()}`, produtoId: "", nome: `🎁 ${m.marca}: Clicker surpresa`, opcao: "Surpreenda-me",
      cor: null, tamanho: null, preco: m.surpresa.preco, quantidade: 1, prazo: "sob encomenda", foto: null,
      observacao: [surpresa.nome.trim() && `Nome: ${surpresa.nome.trim()}`, surpresa.cores.trim() && `Cores que gosta: ${surpresa.cores.trim()}`].filter(Boolean).join(" · ") || "Surpresa total",
    });
    window.dispatchEvent(new Event("abrir-carrinho"));
    setSurpresa({ aberta: false, nome: "", cores: "" });
  }
  function salvar() {
    if (!base) return setAviso("Monte alguma coisa primeiro 😉");
    const letras = e.teclas.map((tc) => (capDe(tc.capId)?.tipo === "letra" ? tc.legenda : "")).join("");
    const nome = `${base.nome} · ${e.teclas.length} teclas${letras ? ` “${letras}”` : ""}`;
    guardarSalvas([{ id: String(Date.now()), nome, escolha: { ...e, nomes: variosNomes ? e.nomes : [] }, data: new Date().toLocaleDateString("pt-BR") }, ...salvas].slice(0, 12));
    setAviso("💾 Montagem salva neste aparelho! Ela aparece lá em cima para você continuar depois.");
  }
  function abrirSalva(s: Salva) {
    setE({ ...VAZIA, ...s.escolha }); setVariosNomes(!!s.escolha.nomes?.length); setSel(0); setAviso(`📂 “${s.nome}” carregada.`);
  }
  // 📸 A prévia vira imagem para mandar no WhatsApp / postar
  async function compartilharPrevia() {
    const svg = previa.current?.querySelector("svg");
    if (!svg || !base) return;
    const dados = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(dados)}`;
    await new Promise((ok) => { img.onload = ok; img.onerror = ok; });
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, "#f3edff"); g.addColorStop(1, "#ffe3ef");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1350);
    const vb = svg.viewBox.baseVal;
    const w = 900, h = vb && vb.width ? (w * vb.height) / vb.width : 300;
    ctx.drawImage(img, 90, 640 - h / 2, w, h);
    ctx.textAlign = "center"; ctx.fillStyle = cor;
    ctx.font = "800 72px 'Baloo 2', system-ui"; ctx.fillText("Olha o que eu montei! ✨", 540, 180);
    ctx.fillStyle = "#3b2a55"; ctx.font = "700 46px system-ui"; ctx.fillText(`${base.nome} · ${teclasDaPrevia.length} teclas`, 540, 1040);
    ctx.font = "500 34px system-ui"; ctx.fillText(`${m.marca} · monte o seu em`, 540, 1160);
    ctx.font = "800 40px system-ui"; ctx.fillStyle = cor; ctx.fillText(`${window.location.host}/${loja.slug}/clickers`, 540, 1220);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"));
    if (!blob) return;
    const arq = new File([blob], "meu-clicker.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [arq] })) await navigator.share({ files: [arq], text: `Olha o clicker que eu montei! ${window.location.href}` }).catch(() => {});
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(arq); a.download = arq.name; a.click(); }
  }

  const passo = "rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5";
  const titulo = (n: string, t: string, extra?: string) => (
    <h2 className="mb-3 flex items-baseline gap-2 font-bold text-stone-900"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm text-white" style={{ background: cor }}>{n}</span>{t}{extra && <span className="ml-auto text-xs font-semibold" style={{ color: cor }}>{extra}</span>}</h2>
  );
  const bolinhaCor = (id: string, hexCor: string, nome: string, marcada: boolean, aoClicar: () => void, pequena?: boolean) => (
    <button key={id} type="button" onClick={aoClicar} title={nome} aria-label={nome} aria-pressed={marcada}
      className={`${pequena ? "h-8 w-8" : "h-10 w-10"} shrink-0 rounded-full border-2 transition-transform hover:scale-110`}
      style={{ background: hexCor, borderColor: marcada ? "#1c1917" : "#e7e5e4", boxShadow: marcada ? `0 0 0 3px ${cor}55` : undefined }} />
  );
  let n = 0;
  const num = () => String(++n);
  const proximaFaixa = [...m.faixasQtd].sort((a, b) => a.min - b.min).find((f) => f.min > o.qtd);
  const teclaSel = e.teclas[sel] ?? null;
  const capSel = teclaSel ? capDe(teclaSel.capId) : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 text-stone-900 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          {/* 💾 Montagens salvas */}
          {salvas.length > 0 && (
            <section className={passo}>
              <h2 className="mb-2 font-bold">💾 Suas montagens salvas</h2>
              <div className="flex flex-wrap gap-2">
                {salvas.map((s) => (
                  <span key={s.id} className="flex items-center gap-1 rounded-full border py-1 pl-3 pr-1 text-xs">
                    <button type="button" onClick={() => abrirSalva(s)} className="font-semibold">{s.nome}</button>
                    <button type="button" onClick={() => guardarSalvas(salvas.filter((x) => x.id !== s.id))} className="rounded-full px-1.5 opacity-50" aria-label="Apagar">✕</button>
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* 🌟 Clicker do mês */}
          {doMes && (
            <button type="button" onClick={() => usarKit(doMes.id)} className="flex w-full flex-wrap items-center gap-3 rounded-3xl p-4 text-left text-white shadow-md" style={{ background: "linear-gradient(120deg,#f59e0b,#ec4899)" }}>
              <span className="rounded-2xl bg-white/90 p-2"><PreviaClicker corBase={hex(doMes.corBase ?? null) ?? "#eeeeee"} teclas={paraPrevia(doMes.teclas)} chaveiro={m.bases.find((b) => b.id === doMes.baseId)?.chaveiro} largura={Math.min(170, 60 + doMes.teclas.length * 28)} /></span>
              <span className="min-w-[11rem] flex-1"><b className="block text-xs uppercase tracking-widest opacity-90">🌟 Clicker do mês</b><b className="block text-lg">{doMes.nome}</b><span className="text-sm opacity-95">{doMes.descricao}</span></span>
              <span className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-pink-600">Quero →</span>
            </button>
          )}

          {kitsAtivos.length > 0 && (
            <section className={passo}>
              <h2 className="mb-3 font-bold">⚡ Atalho · Kits prontos</h2>
              <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
                {kitsAtivos.map((k) => (
                  <button key={k.id} type="button" onClick={() => usarKit(k.id)} className="min-w-[11rem] snap-start rounded-2xl border-2 p-3 text-left transition-transform hover:-translate-y-0.5"
                    style={{ borderColor: e.kitId === k.id ? cor : "#f0ebff", background: e.kitId === k.id ? `${cor}12` : "#fff" }}>
                    <span className="flex h-14 items-center justify-center"><PreviaClicker corBase={hex(k.corBase ?? null) ?? "#eeeeee"} teclas={paraPrevia(k.teclas)} chaveiro={m.bases.find((b) => b.id === k.baseId)?.chaveiro} largura={Math.min(150, 50 + k.teclas.length * 26)} /></span>
                    <b className="mt-1 block">{k.doMes ? "🌟 " : ""}{k.nome}</b>
                    <span className="block text-xs opacity-70">{k.descricao}</span>
                    {k.desconto > 0 && <span className="mt-1 inline-block rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-800">{k.desconto}% off</span>}
                  </button>
                ))}
              </div>
            </section>
          )}

          <QuizClicker kits={kitsAtivos} cor={cor} aoEscolher={usarKit} />
          <RankingMontados slug={loja.slug} cor={cor} />

          {/* 🎁 Surpreenda-me */}
          {m.surpresa.ativo && (
            <section className="rounded-3xl border-2 border-dashed p-4" style={{ borderColor: `${cor}66`, background: `${cor}08` }}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-4xl">🎁</span>
                <span className="min-w-0 flex-1"><b className="block">Surpreenda-me · {formatarPreco(m.surpresa.preco)}</b><span className="text-sm opacity-75">{m.surpresa.descricao}</span></span>
                {!surpresa.aberta && <button type="button" onClick={() => setSurpresa({ ...surpresa, aberta: true })} className="rounded-full px-4 py-2 text-sm font-bold text-white" style={{ background: cor }}>Quero surpresa!</button>}
              </div>
              {surpresa.aberta && (
                <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input value={surpresa.nome} onChange={(ev) => setSurpresa({ ...surpresa, nome: ev.target.value })} maxLength={12} placeholder="Nome (opcional)" className="rounded-xl border bg-white px-3 py-2 text-sm" />
                  <input value={surpresa.cores} onChange={(ev) => setSurpresa({ ...surpresa, cores: ev.target.value })} maxLength={40} placeholder="Cores que gosta (opcional)" className="rounded-xl border bg-white px-3 py-2 text-sm" />
                  <button type="button" onClick={pedirSurpresa} className="rounded-xl px-4 py-2 text-sm font-bold text-white" style={{ background: cor }}>🛒 Adicionar</button>
                </div>
              )}
            </section>
          )}

          {/* 1) Modelo da base */}
          <section className={passo}>
            {titulo(num(), "Modelo da base")}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {bases.map((b) => (
                <button key={b.id} type="button" onClick={() => escolherBase(b.id)} className="rounded-2xl border-2 p-3 text-left transition-transform hover:-translate-y-0.5"
                  style={e.baseId === b.id ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }}>
                  <div className="flex h-16 items-center justify-center">
                    {b.foto ? <img src={b.foto} alt="" className="h-16 w-auto rounded-xl object-cover" />
                      : <PreviaClicker corBase={hex(e.baseId === b.id ? e.corBase : null) ?? coresDaPeca(m, b.cores)[0]?.hex ?? "#eeeeee"} teclas={exemploLisas(coresDaPeca(m, b.cores)[1]?.id ?? null)} chaveiro={b.chaveiro} largura={170} />}
                  </div>
                  <b className="mt-1 block text-sm">{b.nome}</b>
                  {b.descricao && <span className="block text-xs opacity-70">{b.descricao}</span>}
                  <span className="text-xs opacity-60">{b.minTeclas === b.maxTeclas ? `${b.minTeclas} teclas` : `de ${b.minTeclas} a ${b.maxTeclas} teclas`} · a partir de {formatarPreco(b.precoFixo + b.precoPorTecla * b.minTeclas + (caps[0]?.preco ?? 0) * b.minTeclas)}</span>
                  {b.sobEncomenda && <span className="mt-1 block text-[11px] font-semibold text-amber-700">⏳ sob encomenda</span>}
                </button>
              ))}
              {bases.length === 0 && <p className="col-span-full text-sm opacity-60">Em breve! 😊</p>}
            </div>
          </section>

          {/* 🎉 Um clicker ou vários nomes */}
          {base && m.lembrancinhas && letraCap && (
            <div className="grid grid-cols-2 gap-2 text-sm">
              <button type="button" onClick={() => setVariosNomes(false)} className="rounded-2xl border-2 bg-white p-3 font-semibold" style={!variosNomes ? { borderColor: cor, color: cor } : {}}>🖐️ Montar um clicker</button>
              <button type="button" onClick={() => { setVariosNomes(true); if (!e.teclas.length) mudarN(base.minTeclas); }} className="rounded-2xl border-2 bg-white p-3 font-semibold" style={variosNomes ? { borderColor: cor, color: cor } : {}}>🎉 Vários nomes (lembrancinhas)</button>
            </div>
          )}

          {/* 2) Quantas teclas */}
          {base && !variosNomes && base.maxTeclas > base.minTeclas && (
            <section className={passo}>
              {titulo(num(), "Quantas teclas?", `+${formatarPreco(base.precoPorTecla)} por espaço + a tecla`)}
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: base.maxTeclas - base.minTeclas + 1 }, (_, i) => base.minTeclas + i).map((q) => (
                  <button key={q} type="button" onClick={() => mudarN(q)} className="h-11 min-w-11 rounded-xl border-2 px-2 text-lg font-bold"
                    style={e.teclas.length === q ? { background: cor, borderColor: cor, color: "#fff" } : { borderColor: "#e7e5e4" }}>{q}</button>
                ))}
              </div>
              <p className="mt-2 text-xs opacity-60">A base cresce como uma fileira de teclado: 1, 2, 3... até {base.maxTeclas} teclas.</p>
            </section>
          )}

          {/* 3) Cor da base */}
          {base && coresBase.length > 0 && (
            <section className={passo}>
              {titulo(num(), `Cor da base: ${nomeCor(e.corBase)}`)}
              <div className="flex flex-wrap gap-2.5">
                {coresBase.map((c) => bolinhaCor(c.id, c.hex, c.nome, e.corBase === c.id, () => setE((x) => ({ ...x, corBase: c.id }))))}
              </div>
              {m.corDesejada && (
                <label className="mt-3 block text-sm">
                  <span className="font-semibold">🎨 Queria outra cor?</span> <span className="opacity-60">Escreva até 3 opções — a gente confirma no WhatsApp se tem.</span>
                  <input value={e.corDesejada ?? ""} maxLength={60} onChange={(ev) => setE((x) => ({ ...x, corDesejada: ev.target.value }))} placeholder="Ex.: rosa bebê, verde menta ou lilás claro" className="mt-1 w-full rounded-xl border bg-white px-3 py-2" />
                </label>
              )}
            </section>
          )}

          {/* 4) As teclas */}
          {base && !variosNomes && e.teclas.length > 0 && (
            <section className={passo}>
              {titulo(num(), "As teclas", "toque numa tecla para mudar")}
              {/* Atalhos */}
              <div className="mb-3 grid gap-2 sm:grid-cols-2">
                {letraCap && (
                  <div className="rounded-2xl bg-stone-50 p-2.5">
                    <p className="text-xs font-semibold">✍️ Escrever uma palavra ou nome</p>
                    <div className="mt-1 flex gap-1.5">
                      <input value={palavra} onChange={(ev) => setPalavra(ev.target.value)} onKeyDown={(ev) => ev.key === "Enter" && escreverPalavra()} maxLength={base.maxTeclas + 4}
                        placeholder={`Ex.: LOVE (até ${base.maxTeclas})`} className="min-w-0 flex-1 rounded-xl border bg-white px-3 py-2 font-bold uppercase tracking-widest" />
                      <button type="button" onClick={escreverPalavra} className="rounded-xl px-3 text-sm font-bold text-white" style={{ background: cor }}>Usar</button>
                    </div>
                    <p className="mt-1 text-[11px] opacity-60">Cada letra vira uma tecla.</p>
                  </div>
                )}
                <div className="rounded-2xl bg-stone-50 p-2.5">
                  <p className="text-xs font-semibold">🎨 Mesma cor em todas as teclas</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {m.cores.filter((c) => c.ativa).map((c) => bolinhaCor(`todas-${c.id}`, c.hex, c.nome, e.teclas.every((tc) => tc.cor === c.id), () => corEmTodas(c.id), true))}
                  </div>
                </div>
              </div>

              {/* As teclas lado a lado: toque para escolher qual editar */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {e.teclas.map((tc, i) => {
                  const marcada = i === sel;
                  return (
                    <button key={i} type="button" onClick={() => setSel(i)} aria-label={`Tecla ${i + 1}`} aria-pressed={marcada}
                      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border-2 text-lg font-extrabold transition-transform"
                      style={{ background: hex(tc.cor) ?? "#eee", borderColor: marcada ? "#1c1917" : "#00000014", transform: marcada ? "translateY(-3px)" : "none", boxShadow: marcada ? `0 0 0 3px ${cor}55` : "inset 0 -5px 0 #00000018" }}>
                      <span className="leading-none" style={{ color: escura(hex(tc.cor) ?? "#eeeeee") ? "#fff" : "#2b2b2e" }}>{legendaDe(tc) || " "}</span>
                      <span className="text-[9px] font-semibold opacity-60">{i + 1}</span>
                    </button>
                  );
                })}
              </div>

              {/* Editar a tecla escolhida */}
              {teclaSel && (
                <div className="mt-3 rounded-2xl border p-3" style={{ borderColor: `${cor}44` }}>
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="text-sm">Tecla {sel + 1} de {e.teclas.length}</b>
                    <span className="flex-1" />
                    {sel > 0 && <button type="button" onClick={() => setSel(sel - 1)} className="rounded-full border px-2.5 py-1 text-xs">← anterior</button>}
                    {sel < e.teclas.length - 1 && <button type="button" onClick={() => setSel(sel + 1)} className="rounded-full border px-2.5 py-1 text-xs">próxima →</button>}
                    {e.teclas.length > 1 && <button type="button" onClick={() => copiarParaTodas(sel)} className="rounded-full border px-2.5 py-1 text-xs">📋 Igual em todas</button>}
                  </div>
                  <p className="mt-2 text-xs font-semibold opacity-70">Modelo da tecla</p>
                  <div className="mt-1 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                    {caps.map((cap) => (
                      <button key={cap.id} type="button" onClick={() => escolherModelo(sel, cap)} className="rounded-xl border-2 p-1.5 text-center"
                        style={teclaSel.capId === cap.id ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }}>
                        <span className="mx-auto flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-stone-100 text-lg font-extrabold" style={{ boxShadow: "inset 0 -4px 0 #00000014" }}>
                          {cap.foto ? <img src={cap.foto} alt="" className="h-full w-full object-cover" /> : cap.tipo === "letra" ? "Aa" : cap.simbolo}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-semibold leading-tight">{cap.nome}</span>
                        <span className="block text-[10px] opacity-60">{formatarPreco(cap.preco)}{cap.sobEncomenda ? " ⏳" : ""}</span>
                      </button>
                    ))}
                  </div>
                  {capSel?.tipo === "letra" && (
                    <label className="mt-3 block text-sm font-semibold">O que vai escrito nesta tecla
                      <input value={teclaSel.legenda} maxLength={m.maxLegenda} onChange={(ev) => mudarTecla(sel, { legenda: limparLegenda(ev.target.value, m.maxLegenda) })}
                        placeholder={m.maxLegenda > 1 ? "Ex.: A, 7, ♥, ESC" : "Ex.: A"} className="mt-1 w-full rounded-xl border bg-white px-3 py-2 text-xl font-extrabold uppercase tracking-widest" />
                      <span className="text-xs font-normal opacity-60">Até {m.maxLegenda} {m.maxLegenda === 1 ? "caractere" : "caracteres"} por tecla.</span>
                    </label>
                  )}
                  {capSel && coresDaPeca(m, capSel.cores).length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold opacity-70">Cor da tecla: {nomeCor(teclaSel.cor)}</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {coresDaPeca(m, capSel.cores).map((c) => bolinhaCor(c.id, c.hex, c.nome, teclaSel.cor === c.id, () => mudarTecla(sel, { cor: c.id }), true))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* 🎉 Lembrancinhas: um clicker por nome */}
          {base && variosNomes && letraCap && (
            <section className={passo}>
              {titulo(num(), "Os nomes", `${formatarPreco(base.precoPorTecla + letraCap.preco)} por letra`)}
              <textarea rows={6} value={(e.nomes ?? []).join("\n")} onChange={(ev) => setE((x) => ({ ...x, nomes: ev.target.value.split("\n").map((l) => l.slice(0, base.maxTeclas + 2)).slice(0, 200) }))}
                placeholder={"Um nome por linha:\nAna\nPedro\nLaura"} className="w-full rounded-xl border bg-white px-3 py-2 font-semibold uppercase" />
              <p className="mt-1 text-xs opacity-60">🎒 Escolas, festas e aniversários: cada nome vira um clicker com uma tecla por letra (até {base.maxTeclas} letras). {o.nomes.length ? `${o.nomes.length} nomes.` : ""}</p>
              <p className="mt-3 text-xs font-semibold opacity-70">Cor das teclas</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {coresDaPeca(m, letraCap.cores).map((c) => bolinhaCor(c.id, c.hex, c.nome, e.teclas[0]?.cor === c.id, () => setE((x) => ({ ...x, teclas: (x.teclas.length ? x.teclas : [{ capId: letraCap.id, cor: c.id, legenda: "" }]).map((tc) => ({ ...tc, cor: c.id })) })), true))}
              </div>
            </section>
          )}

          {/* Complementos */}
          {base && complementos.length > 0 && (
            <section className={passo}>
              {titulo(num(), "Complementos (opcional)")}
              <div className="grid gap-2 sm:grid-cols-2">
                {complementos.map((c) => {
                  const q = e.complementos[c.id] ?? 0;
                  const mudar = (d: number) => setE((x) => ({ ...x, complementos: { ...x.complementos, [c.id]: Math.max(0, Math.min(3, q + d)) } }));
                  return (
                    <div key={c.id} className="flex items-center gap-2 rounded-2xl border p-2.5">
                      <span className="text-2xl">{c.emoji}</span>
                      <span className="flex-1 text-sm"><b>{c.nome}</b><br /><span className="text-xs opacity-60">{formatarPreco(c.preco)}</span></span>
                      <button type="button" onClick={() => mudar(-1)} disabled={!q} className="h-8 w-8 rounded-lg font-bold disabled:opacity-30" style={{ background: `${cor}1a`, color: cor }}>−</button>
                      <b className="w-4 text-center">{q}</b>
                      <button type="button" onClick={() => mudar(1)} className="h-8 w-8 rounded-lg font-bold text-white" style={{ background: cor }}>+</button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Quantidade */}
          {base && !variosNomes && (
            <section className={passo}>
              {titulo(num(), "Quantos iguais?", m.faixasQtd.length ? "mais unidades = mais barato" : undefined)}
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setE((x) => ({ ...x, quantidade: Math.max(1, (x.quantidade ?? 1) - 1) }))} className="h-10 w-10 rounded-xl text-xl font-bold" style={{ background: `${cor}1a`, color: cor }}>−</button>
                <input inputMode="numeric" value={e.quantidade ?? 1} onChange={(ev) => setE((x) => ({ ...x, quantidade: Math.min(500, Number(ev.target.value.replace(/\D/g, "")) || 1) }))} className="w-16 rounded-xl border bg-white py-2 text-center text-lg font-bold" />
                <button type="button" onClick={() => setE((x) => ({ ...x, quantidade: (x.quantidade ?? 1) + 1 }))} className="h-10 w-10 rounded-xl text-xl font-bold text-white" style={{ background: cor }}>+</button>
              </div>
              {m.faixasQtd.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                  {[...m.faixasQtd].sort((a, b) => a.min - b.min).map((f) => (
                    <span key={f.min} className="rounded-full px-2.5 py-1 font-semibold" style={o.qtd >= f.min ? { background: "#dcfce7", color: "#166534" } : { background: "#f5f5f4" }}>{f.min}+ un · {f.pct}% off</span>
                  ))}
                </div>
              )}
              {proximaFaixa && <p className="mt-1 text-xs opacity-70">Faltam {proximaFaixa.min - o.qtd} para ganhar {proximaFaixa.pct}% off 😉</p>}
            </section>
          )}
        </div>

        {/* ---------- Prévia + orçamento ---------- */}
        <aside className="min-w-0 space-y-3 lg:sticky lg:top-4 lg:self-start" id="passo-previa">
          <section className={`${passo} text-center`}>
            <h2 className="mb-2 font-bold">👀 Prévia ao vivo</h2>
            {base && teclasDaPrevia.length > 0 ? (
              <>
                <div className="flex justify-center overflow-x-auto py-2" ref={previa}>
                  <PreviaClicker corBase={hex(e.corBase) ?? "#eeeeee"} teclas={paraPrevia(teclasDaPrevia)} chaveiro={base.chaveiro} largura={Math.min(320, 90 + teclasDaPrevia.length * 60)} />
                </div>
                <p className="text-xs opacity-60">Prévia ilustrativa — a peça real é impressa em 3D, com teclas de verdade que clicam 💜</p>
                <div className="mt-2 flex justify-center gap-2">
                  <button type="button" onClick={compartilharPrevia} className="rounded-full border px-3 py-1.5 text-xs font-semibold">📸 Compartilhar</button>
                  <button type="button" onClick={salvar} className="rounded-full border px-3 py-1.5 text-xs font-semibold">💾 Salvar montagem</button>
                </div>
              </>
            ) : <p className="py-10 text-sm opacity-60">{base ? "Escreva um nome para ver a prévia ✨" : "Escolha o modelo da base para ver a prévia ✨"}</p>}
          </section>

          <section className={passo}>
            <h2 className="mb-2 font-bold">🧾 Orçamento{o.qtd > 1 ? ` · ${o.qtd} unidades` : ""}</h2>
            {o.linhas.length === 0 ? <p className="text-sm opacity-60">Nada escolhido ainda.</p> : (
              <ul className="space-y-1 text-sm">
                {o.qtd > 1 && !o.nomes.length && <li className="text-xs font-semibold opacity-60">Cada unidade:</li>}
                {o.linhas.map((l, i) => (
                  <li key={i} className="flex gap-2"><span className="flex-1">{l.nome}{l.cor ? <span className="opacity-60"> ({l.cor})</span> : ""}</span><span className="opacity-60">{l.qtd}x</span><b className="w-20 text-right">{formatarPreco(l.preco * l.qtd)}</b></li>
                ))}
                {o.desconto > 0 && <li className="flex text-green-700"><span className="flex-1">Desconto {o.porQtd ? "por quantidade" : o.kit?.nome} ({o.pct}%)</span><b>−{formatarPreco(o.desconto)}</b></li>}
              </ul>
            )}
            <div className="mt-3 flex items-baseline justify-between border-t pt-3">
              <span className="font-semibold">Total</span>
              <b className="text-2xl" style={{ color: cor }}>{formatarPreco(o.total)}</b>
            </div>
            {o.qtd > 1 && <p className="text-right text-xs opacity-60">{formatarPreco(o.total / o.qtd)} cada{o.nomes.length ? " (em média)" : ""}</p>}
            {aviso && <p className="mt-2 rounded-xl bg-amber-50 p-2 text-sm text-amber-900">{aviso}</p>}
            <button type="button" onClick={adicionar} className="mt-3 w-full rounded-2xl p-3 font-bold text-white shadow" style={{ background: cor }}>🛒 Adicionar à sacola</button>
            {loja.whatsapp && <button type="button" onClick={whatsapp} className="mt-2 w-full rounded-2xl bg-[#25D366] p-3 font-bold text-white">📲 Pedir direto no WhatsApp</button>}
            {m.prazo && <p className="mt-2 text-center text-xs opacity-60">⏳ {m.prazo}</p>}
          </section>
          {m.aviso && <p className="rounded-2xl bg-amber-50 p-3 text-xs text-amber-900">⚠️ {m.aviso}</p>}
        </aside>

        {base && (
          <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-white/95 p-3 backdrop-blur lg:hidden">
            <span className="flex-1 text-sm">Total <b className="text-lg" style={{ color: cor }}>{formatarPreco(o.total)}</b>{descontoQtd(m, o.qtd) ? <span className="ml-1 text-xs text-green-700">-{o.pct}%</span> : null}</span>
            <button type="button" onClick={adicionar} className="rounded-xl px-4 py-2.5 font-bold text-white" style={{ background: cor }}>🛒 Adicionar</button>
          </div>
        )}
      </div>

      {/* 📸 Montagens reais */}
      {m.galeria.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-bold text-stone-900">📸 Clickers dos nossos clientes</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {m.galeria.map((g) => (
              <figure key={g.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                <img src={g.foto} alt={g.legenda} loading="lazy" className="aspect-square w-full object-cover" />
                <figcaption className="p-2.5 text-sm text-stone-800">
                  {g.estrelas > 0 && <span className="text-amber-500">{"★".repeat(g.estrelas)}</span>}
                  {g.legenda && <span className="block">{g.legenda}</span>}
                  {g.cliente && <span className="block text-xs opacity-60">— {g.cliente}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
