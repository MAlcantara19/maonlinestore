"use client";
// =====================================================================
// 🖐️ MONTE SEU CLICKER — a tela do cliente
//   🌟 Clicker do mês · ⚡ kits prontos · 🎁 Surpreenda-me
//   tipo → peça principal → cor (ou "quero outra cor") → acessórios →
//   letras/nome (ou vários nomes, para lembrancinhas) → quantidade →
//   prévia ao vivo → orçamento → sacola / WhatsApp.
//   💾 Salvar a montagem · 📸 Compartilhar a prévia como imagem
//   📸 Galeria de montagens reais dos clientes
// As opções vêm do painel ("🖐️ Monte seu clicker").
// =====================================================================
import QuizClicker from "@/components/QuizClicker";
import RankingMontados from "@/components/RankingMontados";
import { useEffect, useMemo, useRef, useState } from "react";
import { adicionarAoCarrinho } from "@/lib/carrinho";
import { formatarPreco } from "@/lib/formato";
import { linkWhatsApp } from "@/lib/whatsapp";
import { coresDaPeca, descontoQtd, orcamento, type Escolha, type Montador, type TipoMontagem } from "@/lib/montador";
import PreviaClicker from "@/components/PreviaClicker";

const VAZIA: Escolha = { baseId: null, corBase: null, acessorios: {}, letras: "", corLetras: null, kitId: null, quantidade: 1, nomes: [], corDesejada: "" };
type Salva = { id: string; nome: string; tipo: TipoMontagem; escolha: Escolha; data: string };

export default function MontadorClicker({ m, loja }: { m: Montador; loja: { slug: string; nome: string; cor: string; whatsapp: string | null } }) {
  const tiposAtivos = (Object.keys(m.tipos) as TipoMontagem[]).filter((t) => m.tipos[t] && m.bases.some((b) => b.ativa && b.tipo === t));
  const [tipo, setTipo] = useState<TipoMontagem>(tiposAtivos[0] ?? "clicker");
  const [e, setE] = useState<Escolha>(VAZIA);
  const [aviso, setAviso] = useState("");
  const [variosNomes, setVariosNomes] = useState(false);
  const [salvas, setSalvas] = useState<Salva[]>([]);
  const [surpresa, setSurpresa] = useState({ aberta: false, nome: "", cores: "" });
  const previa = useRef<HTMLDivElement>(null);
  const cor = loja.cor;
  const chaveSalvas = `montagens:${loja.slug}`;

  useEffect(() => { try { setSalvas(JSON.parse(localStorage.getItem(chaveSalvas) ?? "[]")); } catch {} }, [chaveSalvas]);
  const guardarSalvas = (l: Salva[]) => { setSalvas(l); try { localStorage.setItem(chaveSalvas, JSON.stringify(l)); } catch {} };

  const bases = m.bases.filter((b) => b.ativa && b.tipo === tipo);
  const simbolos = m.acessorios.filter((a) => a.ativa && a.grupo === "simbolo");
  const complementos = m.acessorios.filter((a) => a.ativa && a.grupo === "complemento");
  const o = useMemo(() => orcamento(m, { ...e, nomes: variosNomes ? e.nomes : [] }), [m, e, variosNomes]);
  const base = o.base;
  const coresBase = base ? coresDaPeca(m, base.cores) : [];
  const hex = (id: string | null) => m.cores.find((c) => c.id === id)?.hex ?? null;
  const nomeCor = (id: string | null) => m.cores.find((c) => c.id === id)?.nome ?? "";
  const limite = base?.limite ?? 6;
  const kitsAtivos = m.kits.filter((k) => k.ativo);
  const doMes = kitsAtivos.find((k) => k.doMes);

  function escolherBase(id: string) {
    const b = m.bases.find((x) => x.id === id)!;
    const cores = coresDaPeca(m, b.cores);
    setE((x) => ({ ...x, baseId: id, kitId: null, corBase: cores.some((c) => c.id === x.corBase) ? x.corBase : cores[0]?.id ?? null }));
  }
  function mudarQtd(id: string, delta: number, simbolo: boolean) {
    const atual = e.acessorios[id]?.qtd ?? 0;
    if (delta > 0 && simbolo && o.qtdAcessorios >= limite) { setAviso(`Essa peça aguenta até ${limite} acessórios 😉`); return; }
    setAviso("");
    const a = m.acessorios.find((x) => x.id === id)!;
    const cores = coresDaPeca(m, a.cores);
    setE((x) => ({ ...x, kitId: null, acessorios: { ...x.acessorios, [id]: { qtd: Math.max(0, atual + delta), cor: x.acessorios[id]?.cor ?? cores[0]?.id ?? null } } }));
  }
  function usarKit(id: string) {
    const k = m.kits.find((x) => x.id === id)!;
    const b = m.bases.find((x) => x.id === k.baseId);
    if (!b) return;
    setTipo(b.tipo);
    const cores = coresDaPeca(m, b.cores);
    const acessorios: Escolha["acessorios"] = {};
    Object.entries(k.acessorios).forEach(([aid, q]) => {
      const a = m.acessorios.find((x) => x.id === aid);
      if (a) acessorios[aid] = { qtd: q, cor: coresDaPeca(m, a.cores)[0]?.id ?? null };
    });
    setVariosNomes(false);
    setE({ ...VAZIA, baseId: b.id, corBase: cores.some((c) => c.id === k.corBase) ? k.corBase! : cores[0]?.id ?? null, acessorios, letras: k.letras ?? "", corLetras: m.cores.find((c) => c.ativa)?.id ?? null, kitId: k.id });
    setAviso(`✨ ${k.nome} escolhido! Pode mudar o que quiser.`);
    document.getElementById("passo-previa")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // Texto de cada parte (vai no pedido e no WhatsApp)
  const extras = () => [
    e.corDesejada?.trim() && `Cor desejada: ${e.corDesejada.trim()} (confirmar disponibilidade)`,
    o.qtd > 1 && `Quantidade: ${o.qtd} unidades`,
  ].filter(Boolean) as string[];

  function adicionar() {
    if (!base) return setAviso("Escolha a peça principal primeiro 👆");
    const unit = Math.round((o.total / o.qtd) * 100) / 100;
    adicionarAoCarrinho(loja.slug, {
      chave: `clicker|unico|${Date.now()}`, produtoId: "",
      nome: `🖐️ ${o.kit ? o.kit.nome : `${m.marca}: ${base.nome}`}`,
      opcao: o.nomes.length ? "Lembrancinhas com nome" : tipo === "clicker" ? "Clicker montado" : "Chaveiro montado",
      cor: nomeCor(e.corBase) || null, tamanho: null,
      preco: unit, quantidade: o.qtd, prazo: o.sobEncomenda ? "sob encomenda" : null, foto: base.foto ?? null,
      observacao: [o.linhas.map((l) => `${l.codigo} ${l.nome}${l.cor ? ` (${l.cor})` : ""} ${l.qtd}x`).join(" + "), ...extras(), o.desconto ? `desconto ${o.pct}%` : ""].filter(Boolean).join(" · "),
    });
    window.dispatchEvent(new Event("abrir-carrinho"));
    setAviso("🛒 Foi para a sacola! Quer montar outro? É só mudar as escolhas.");
  }
  function whatsapp() {
    if (!base) return setAviso("Escolha a peça principal primeiro 👆");
    const msg = [`Olá! Quero esta montagem (${m.marca}):`, `Categoria: ${tipo === "clicker" ? "Clicker sensorial" : "Chaveiro montável"}`, ...(o.kit ? [`Kit: ${o.kit.nome}`] : []),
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
    const nome = `${base.nome}${e.letras.trim() ? ` “${e.letras.trim()}”` : ""} · ${nomeCor(e.corBase)}`;
    guardarSalvas([{ id: String(Date.now()), nome, tipo, escolha: { ...e, nomes: variosNomes ? e.nomes : [] }, data: new Date().toLocaleDateString("pt-BR") }, ...salvas].slice(0, 12));
    setAviso("💾 Montagem salva neste aparelho! Ela aparece lá em cima para você continuar depois.");
  }
  function abrirSalva(s: Salva) {
    setTipo(s.tipo); setE({ ...VAZIA, ...s.escolha }); setVariosNomes(!!s.escolha.nomes?.length); setAviso(`📂 “${s.nome}” carregada.`);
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
    ctx.drawImage(img, 140, 190, 800, 800);
    ctx.textAlign = "center"; ctx.fillStyle = cor;
    ctx.font = "800 72px 'Baloo 2', system-ui"; ctx.fillText("Olha o que eu montei! ✨", 540, 140);
    ctx.fillStyle = "#3b2a55"; ctx.font = "700 46px system-ui"; ctx.fillText(`${base.nome}${e.letras.trim() ? ` “${e.letras.trim().toUpperCase()}”` : ""}`, 540, 1080);
    ctx.font = "500 34px system-ui"; ctx.fillText(`${m.marca} · monte o seu em`, 540, 1180);
    ctx.font = "800 40px system-ui"; ctx.fillStyle = cor; ctx.fillText(`${window.location.host}/${loja.slug}/clickers`, 540, 1240);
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
      className={`${pequena ? "h-7 w-7" : "h-10 w-10"} shrink-0 rounded-full border-2 transition-transform hover:scale-110`}
      style={{ background: hexCor, borderColor: marcada ? "#1c1917" : "#e7e5e4", boxShadow: marcada ? `0 0 0 3px ${cor}55` : undefined }} />
  );
  let n = 0;
  const num = () => String(++n);
  const proximaFaixa = [...m.faixasQtd].sort((a, b) => a.min - b.min).find((f) => f.min > o.qtd);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 text-stone-900 lg:grid-cols-[minmax(0,1fr)_20rem]">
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
            <button type="button" onClick={() => usarKit(doMes.id)} className="flex w-full items-center gap-3 rounded-3xl p-4 text-left text-white shadow-md" style={{ background: "linear-gradient(120deg,#f59e0b,#ec4899)" }}>
              <span className="text-4xl">🌟</span>
              <span className="flex-1"><b className="block text-xs uppercase tracking-widest opacity-90">Clicker do mês</b><b className="block text-lg">{doMes.nome}</b><span className="text-sm opacity-95">{doMes.descricao}</span></span>
              <span className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-pink-600">Quero →</span>
            </button>
          )}

          {kitsAtivos.length > 0 && (
            <section className={passo}>
              <h2 className="mb-3 font-bold">⚡ Atalho · Kits prontos</h2>
              <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
                {kitsAtivos.map((k) => (
                  <button key={k.id} type="button" onClick={() => usarKit(k.id)} className="min-w-[10rem] snap-start rounded-2xl border-2 p-3 text-left transition-transform hover:-translate-y-0.5"
                    style={{ borderColor: e.kitId === k.id ? cor : "#f0ebff", background: e.kitId === k.id ? `${cor}12` : "#fff" }}>
                    <b className="block">{k.doMes ? "🌟 " : ""}{k.nome}</b>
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

          {tiposAtivos.length > 1 && (
            <section className={passo}>
              {titulo(num(), "O que você quer montar?")}
              <div className="grid grid-cols-2 gap-2">
                {tiposAtivos.map((t) => (
                  <button key={t} type="button" onClick={() => { setTipo(t); setE(VAZIA); setAviso(""); }} className="rounded-2xl border-2 p-3 font-semibold"
                    style={tipo === t ? { borderColor: cor, background: `${cor}12`, color: cor } : { borderColor: "#e7e5e4" }}>
                    {t === "clicker" ? "🖐️ Clicker sensorial" : "🔑 Chaveiro montável"}
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className={passo}>
            {titulo(num(), "Peça principal")}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {bases.map((b) => (
                <button key={b.id} type="button" onClick={() => escolherBase(b.id)} className="rounded-2xl border-2 p-2 text-left transition-transform hover:-translate-y-0.5"
                  style={e.baseId === b.id ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }}>
                  <div className="flex justify-center">
                    <PreviaClicker forma={b.forma} foto={b.foto} cor={hex(e.baseId === b.id ? e.corBase : null) ?? coresDaPeca(m, b.cores)[0]?.hex ?? "#d6ccff"} simbolos={[]} complementos={[]} chaveiro={b.tipo === "chaveiro"} tamanho={90} />
                  </div>
                  <b className="block text-sm">{b.nome}</b>
                  <span className="text-xs opacity-60">{b.codigo} · {formatarPreco(b.preco)}</span>
                  {b.sobEncomenda && <span className="mt-1 block text-[11px] font-semibold text-amber-700">⏳ sob encomenda</span>}
                </button>
              ))}
              {bases.length === 0 && <p className="col-span-full text-sm opacity-60">Em breve! 😊</p>}
            </div>
          </section>

          {base && coresBase.length > 0 && (
            <section className={passo}>
              {titulo(num(), `Cor da peça: ${nomeCor(e.corBase)}`)}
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

          {base && simbolos.length > 0 && (
            <section className={passo}>
              {titulo(num(), "Acessórios", `${o.qtdAcessorios} de ${limite}`)}
              <ul className="space-y-2">
                {simbolos.map((a) => {
                  const q = e.acessorios[a.id]?.qtd ?? 0;
                  const cores = coresDaPeca(m, a.cores);
                  return (
                    <li key={a.id} className="rounded-2xl border p-2.5" style={q ? { borderColor: `${cor}66`, background: `${cor}08` } : {}}>
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-100 text-2xl">{a.foto ? <img src={a.foto} alt="" className="h-full w-full object-cover" /> : a.emoji}</span>
                        <span className="min-w-0 flex-1"><b className="block text-sm">{a.nome}</b><span className="text-xs opacity-60">{a.codigo} · {formatarPreco(a.preco)}{a.sobEncomenda ? " · ⏳ sob encomenda" : ""}</span></span>
                        <button type="button" onClick={() => mudarQtd(a.id, -1, true)} disabled={!q} className="h-9 w-9 rounded-xl text-lg font-bold disabled:opacity-30" style={{ background: `${cor}1a`, color: cor }}>−</button>
                        <b className="w-5 text-center">{q}</b>
                        <button type="button" onClick={() => mudarQtd(a.id, 1, true)} className="h-9 w-9 rounded-xl text-lg font-bold text-white" style={{ background: cor }}>+</button>
                      </div>
                      {q > 0 && cores.length > 1 && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-14">
                          <span className="text-xs opacity-60">Cor:</span>
                          {cores.map((c) => bolinhaCor(c.id, c.hex, c.nome, e.acessorios[a.id]?.cor === c.id, () => setE((x) => ({ ...x, acessorios: { ...x.acessorios, [a.id]: { qtd: q, cor: c.id } } })), true))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {base?.letras && m.letras.ativo && (
            <section className={passo}>
              {titulo(num(), m.letras.rotulo, `${formatarPreco(m.letras.preco)} por letra`)}
              {m.lembrancinhas && (
                <div className="mb-3 grid grid-cols-2 gap-2 text-sm">
                  <button type="button" onClick={() => setVariosNomes(false)} className="rounded-xl border-2 p-2 font-semibold" style={!variosNomes ? { borderColor: cor, color: cor } : {}}>✏️ Um nome</button>
                  <button type="button" onClick={() => setVariosNomes(true)} className="rounded-xl border-2 p-2 font-semibold" style={variosNomes ? { borderColor: cor, color: cor } : {}}>🎉 Vários nomes (lembrancinhas)</button>
                </div>
              )}
              {variosNomes ? (
                <>
                  <textarea rows={5} value={(e.nomes ?? []).join("\n")} onChange={(ev) => setE((x) => ({ ...x, nomes: ev.target.value.split("\n").map((l) => l.replace(/[^\p{L}\p{N} ]/gu, "").slice(0, m.letras.max)).slice(0, 200) }))}
                    placeholder={"Um nome por linha:\nAna\nPedro\nLaura"} className="w-full rounded-xl border bg-white px-3 py-2 font-semibold uppercase" />
                  <p className="mt-1 text-xs opacity-60">🎒 Para escolas, festas e aniversários: cada nome vira uma peça igual, com o nome. {o.nomes.length ? `${o.nomes.length} nomes.` : ""}</p>
                </>
              ) : (
                <input value={e.letras} maxLength={m.letras.max} onChange={(ev) => setE((x) => ({ ...x, letras: ev.target.value.replace(/[^\p{L}\p{N} ]/gu, ""), corLetras: x.corLetras ?? m.cores.find((c) => c.ativa)?.id ?? null }))}
                  placeholder={`Até ${m.letras.max} letras (ex.: ANA)`} className="w-full rounded-xl border bg-white px-3 py-2.5 text-lg font-bold uppercase tracking-widest" />
              )}
              {(e.letras.trim() || o.nomes.length > 0) && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs opacity-60">Cor das letras:</span>
                  {m.cores.filter((c) => c.ativa).map((c) => bolinhaCor(c.id, c.hex, c.nome, e.corLetras === c.id, () => setE((x) => ({ ...x, corLetras: c.id })), true))}
                </div>
              )}
            </section>
          )}

          {base && complementos.length > 0 && (
            <section className={passo}>
              {titulo(num(), "Complementos (argola, mosquetão...)")}
              <div className="grid gap-2 sm:grid-cols-2">
                {complementos.map((a) => {
                  const q = e.acessorios[a.id]?.qtd ?? 0;
                  return (
                    <div key={a.id} className="flex items-center gap-2 rounded-2xl border p-2.5">
                      <span className="text-2xl">{a.emoji}</span>
                      <span className="flex-1 text-sm"><b>{a.nome}</b><br /><span className="text-xs opacity-60">{formatarPreco(a.preco)}</span></span>
                      <button type="button" onClick={() => mudarQtd(a.id, -1, false)} disabled={!q} className="h-8 w-8 rounded-lg font-bold disabled:opacity-30" style={{ background: `${cor}1a`, color: cor }}>−</button>
                      <b className="w-4 text-center">{q}</b>
                      <button type="button" onClick={() => mudarQtd(a.id, 1, false)} className="h-8 w-8 rounded-lg font-bold text-white" style={{ background: cor }}>+</button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {base && !o.nomes.length && (
            <section className={passo}>
              {titulo(num(), "Quantas iguais?", m.faixasQtd.length ? "mais unidades = mais barato" : undefined)}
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
            {base ? (
              <>
                <div className="flex justify-center" ref={previa}>
                  <PreviaClicker forma={base.forma} foto={base.foto} cor={hex(e.corBase) ?? "#d6ccff"} letras={base.letras && m.letras.ativo ? (o.nomes[0] ?? e.letras) : ""} corLetras={hex(e.corLetras) ?? "#ffffff"} chaveiro={base.tipo === "chaveiro"}
                    simbolos={simbolos.flatMap((a) => Array.from({ length: e.acessorios[a.id]?.qtd ?? 0 }, () => ({ emoji: a.emoji, cor: hex(e.acessorios[a.id]?.cor ?? null) })))}
                    complementos={complementos.flatMap((a) => Array.from({ length: e.acessorios[a.id]?.qtd ?? 0 }, () => a.emoji))} />
                </div>
                <p className="text-xs opacity-60">Prévia ilustrativa — a peça real é impressa em 3D 💜</p>
                <div className="mt-2 flex justify-center gap-2">
                  <button type="button" onClick={compartilharPrevia} className="rounded-full border px-3 py-1.5 text-xs font-semibold">📸 Compartilhar</button>
                  <button type="button" onClick={salvar} className="rounded-full border px-3 py-1.5 text-xs font-semibold">💾 Salvar montagem</button>
                </div>
              </>
            ) : <p className="py-10 text-sm opacity-60">Escolha a peça principal para ver a prévia ✨</p>}
          </section>

          <section className={passo}>
            <h2 className="mb-2 font-bold">🧾 Orçamento{o.qtd > 1 ? ` · ${o.qtd} unidades` : ""}</h2>
            {o.linhas.length === 0 ? <p className="text-sm opacity-60">Nada escolhido ainda.</p> : (
              <ul className="space-y-1 text-sm">
                {o.qtd > 1 && <li className="text-xs font-semibold opacity-60">Cada unidade:</li>}
                {o.linhas.filter((l) => l.codigo !== "VC-LT" || !o.nomes.length).map((l, i) => (
                  <li key={i} className="flex gap-2"><span className="flex-1">{l.nome}{l.cor ? <span className="opacity-60"> ({l.cor})</span> : ""}</span><span className="opacity-60">{l.qtd}x</span><b className="w-20 text-right">{formatarPreco(l.preco * l.qtd)}</b></li>
                ))}
                {o.nomes.length > 0 && <li className="flex gap-2"><span className="flex-1">Nomes ({o.nomes.length})</span><b>{formatarPreco(o.linhas.find((l) => l.codigo === "VC-LT")!.qtd * m.letras.preco)}</b></li>}
                {o.desconto > 0 && <li className="flex text-green-700"><span className="flex-1">Desconto {o.porQtd ? "por quantidade" : o.kit?.nome} ({o.pct}%)</span><b>−{formatarPreco(o.desconto)}</b></li>}
              </ul>
            )}
            <div className="mt-3 flex items-baseline justify-between border-t pt-3">
              <span className="font-semibold">Total</span>
              <b className="text-2xl" style={{ color: cor }}>{formatarPreco(o.total)}</b>
            </div>
            {o.qtd > 1 && <p className="text-right text-xs opacity-60">{formatarPreco(o.total / o.qtd)} cada</p>}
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
          <h2 className="text-xl font-bold text-stone-900">📸 Montagens dos nossos clientes</h2>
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
