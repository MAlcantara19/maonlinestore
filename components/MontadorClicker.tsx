"use client";
// =====================================================================
// 🖐️ MONTE SEU CLICKER — a tela do cliente
//   🌟 Clicker do mês · ⚡ kits prontos · 🧩 quiz · 🎁 Surpreenda-me
//   1) tipo: ⌨️ teclas (blocos) · 🔤 texto · 🖼️ imagem
//   2) teclas: layout (fileira, coluna, grade, WASD, setas), quantas,
//      cada tecla (lisa, letra, símbolo da biblioteca), cores, tamanho
//      ou texto (1–2 linhas) ou formato/foto
//   3) acabamento: cor e textura do corpo, perfil da tecla, fonte,
//      peso e tamanho da letra, lado da argola do chaveiro (+ mm)
//   → prévia ao vivo → orçamento → sacola / WhatsApp (com a FICHA
//   TÉCNICA para refazer no Gerador de Clicker).
// As opções vêm do painel ("🖐️ Monte seu clicker").
// =====================================================================
import QuizClicker from "@/components/QuizClicker";
import RankingMontados from "@/components/RankingMontados";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { adicionarAoCarrinho } from "@/lib/carrinho";
import { formatarPreco } from "@/lib/formato";
import { linkWhatsApp } from "@/lib/whatsapp";
import { enviarArquivo } from "@/lib/upload";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import {
  LAYOUTS, capDeLetra, capDeSimbolo, codificarMontagem, coresDaPeca, lerMontagem, descontoQtd, fichaTecnica, fonteDe, legendaDaTecla, limparLegenda, limparLinha,
  orcamento, perfilDe, posicoes, texturaDe, type BaseMontador, type Escolha, type KeycapMontador, type KitMontador, type Lado,
  type LayoutId, type Montador, type Peso, type Tecla,
} from "@/lib/montador";
import { SIMBOLOS, buscarSimbolos, simboloPorEmoji } from "@/lib/simbolos";
import PreviaClicker, { escura, type TeclaPrevia } from "@/components/PreviaClicker";

const VAZIA: Escolha = { baseId: null, corBase: null, teclas: [], complementos: {}, kitId: null, quantidade: 1, nomes: [], corDesejada: "" };
type Salva = { id: string; nome: string; escolha: Escolha; data: string };
const LADOS: { id: Lado; nome: string }[] = [{ id: "esquerda", nome: "Esquerda" }, { id: "direita", nome: "Direita" }, { id: "cima", nome: "Em cima" }, { id: "baixo", nome: "Embaixo" }];
const ICONE_MODO = { blocos: "⌨️", texto: "🔤", imagem: "🖼️" } as const;

export default function MontadorClicker({ m, loja }: { m: Montador; loja: { slug: string; nome: string; cor: string; whatsapp: string | null } }) {
  const bases = m.bases.filter((b) => b.ativa);
  const caps = m.keycaps.filter((k) => k.ativa);
  const complementos = m.complementos.filter((c) => c.ativa);
  const letraCap = capDeLetra(m);
  const simCap = capDeSimbolo(m);
  const coresAtivas = m.cores.filter((c) => c.ativa);
  const primeiraCor = coresAtivas[0]?.id ?? null;
  const perfis = m.perfis.filter((x) => x.ativo), texturas = m.texturas.filter((x) => x.ativo), fontes = m.fontes.filter((x) => x.ativo);
  const formas = m.formas.filter((x) => x.ativa);

  const [e, setE] = useState<Escolha>(VAZIA);
  const [sel, setSel] = useState(0);
  const [palavra, setPalavra] = useState("");
  const [aviso, setAviso] = useState("");
  const [variosNomes, setVariosNomes] = useState(false);
  const [salvas, setSalvas] = useState<Salva[]>([]);
  const [surpresa, setSurpresa] = useState({ aberta: false, nome: "", cores: "" });
  const [grupoSim, setGrupoSim] = useState(SIMBOLOS[0].id);
  const [buscaSim, setBuscaSim] = useState("");
  const [enviando, setEnviando] = useState(false);
  const previa = useRef<HTMLDivElement>(null);
  const cor = loja.cor;
  const chaveSalvas = `montagens-v3:${loja.slug}`;

  useEffect(() => { try { setSalvas(JSON.parse(localStorage.getItem(chaveSalvas) ?? "[]")); } catch {} }, [chaveSalvas]);
  // 🔗 Abriu pelo link de uma montagem (ex.: o link que vai no WhatsApp)? Volta igualzinho.
  useEffect(() => {
    const salva = lerMontagem(new URLSearchParams(window.location.search).get("montagem"));
    if (!salva || !m.bases.some((b) => b.id === salva.baseId)) return;
    setE(salva); setVariosNomes(!!salva.nomes?.length); // eslint-disable-line react-hooks/set-state-in-effect
    setAviso("🔗 Esta é a montagem do link. Pode mudar o que quiser.");
  }, [m]);
  // 🧊 Quem cuida da loja (logado no painel) pode baixar o arquivo 3D daqui
  const [daLoja, setDaLoja] = useState(false);
  const [gerando, setGerando] = useState(false);
  // Barra fixa de baixo no celular: avisa os botões flutuantes (sacola, WhatsApp) para subirem
  const temBarra = !!e.baseId;
  useEffect(() => {
    document.documentElement.style.setProperty("--barra-inferior", temBarra ? "5.5rem" : "0px");
    return () => { document.documentElement.style.removeProperty("--barra-inferior"); };
  }, [temBarra]);
  useEffect(() => { supabaseNavegador().auth.getSession().then(({ data }: { data: { session: unknown } }) => setDaLoja(!!data.session)).catch(() => {}); }, []);
  const guardarSalvas = (l: Salva[]) => { setSalvas(l); try { localStorage.setItem(chaveSalvas, JSON.stringify(l)); } catch {} };

  const escolhaFinal = { ...e, nomes: variosNomes ? e.nomes : [] };
  const o = useMemo(() => orcamento(m, escolhaFinal), [m, e, variosNomes]); // eslint-disable-line react-hooks/exhaustive-deps
  const base = o.base;
  const modo = base?.modo ?? "blocos";
  const coresBase = base ? coresDaPeca(m, base.cores) : [];
  const hex = (id: string | null | undefined) => m.cores.find((c) => c.id === id)?.hex ?? null;
  const nomeCor = (id: string | null | undefined) => m.cores.find((c) => c.id === id)?.nome ?? "";
  const capDe = (id: string) => m.keycaps.find((k) => k.id === id) ?? null;
  const kitsAtivos = m.kits.filter((k) => k.ativo && m.bases.some((b) => b.id === k.baseId && b.ativa));
  const doMes = kitsAtivos.find((k) => k.doMes);
  // cor da letra que aparece bem em cima da tecla
  const corQueContrasta = (corTecla: string | null) => {
    const claro = !escura(hex(corTecla) ?? "#ffffff");
    return (claro ? coresAtivas.find((c) => escura(c.hex) && c.id !== corTecla) : coresAtivas.find((c) => !escura(c.hex) && c.id !== corTecla))?.id ?? null;
  };
  const corPadraoTecla = (cap: KeycapMontador | null, atual: string | null) => {
    const cs = cap ? coresDaPeca(m, cap.cores) : [];
    return cs.some((c) => c.id === atual) ? atual : cs[0]?.id ?? primeiraCor;
  };

  const paraPrevia = (teclas: Tecla[]): TeclaPrevia[] => teclas.map((tc) => ({ cor: hex(tc.cor) ?? "#eeeeee", legenda: legendaDaTecla(m, tc), corLegenda: hex(tc.corLegenda), tamanho: tc.tamanho }));
  const teclasDaPrevia: Tecla[] = variosNomes && o.nomes[0] && letraCap
    ? o.nomes[0].slice(0, base?.maxTeclas ?? 10).split("").map((ch) => ({ capId: letraCap.id, cor: e.teclas[0]?.cor ?? primeiraCor, legenda: ch, corLegenda: e.teclas[0]?.corLegenda ?? null }))
    : e.teclas;
  const colunas = (layout: LayoutId | undefined, n: number) => Math.max(1, ...posicoes(layout, n).map((q) => q.x + 1));
  const propsDaPrevia = (b: BaseMontador, x: Escolha, teclas: Tecla[]) => ({
    modo: b.modo, corBase: hex(x.corBase) ?? "#eeeeee", teclas: paraPrevia(teclas), layout: x.layout, chaveiro: b.chaveiro,
    lado: x.lado, deslocamento: x.deslocamento, perfil: perfilDe(m, x)?.id, textura: texturaDe(m, x)?.id, fonte: fonteDe(m, x)?.css,
    peso: x.peso, tamanhoLetra: x.tamanhoLetra, linhas: x.linhas, forma: m.formas.find((f) => f.id === x.forma)?.emoji ?? null, foto: x.foto,
  });
  const kitPrevia = (k: KitMontador, largura: number) => {
    const b = m.bases.find((x) => x.id === k.baseId);
    return b ? <PreviaClicker {...propsDaPrevia(b, { ...VAZIA, corBase: k.corBase ?? null, layout: k.layout }, k.teclas)} largura={largura} /> : null;
  };

  function escolherBase(id: string) {
    const b = m.bases.find((x) => x.id === id)!;
    const cores = coresDaPeca(m, b.cores);
    setE((x) => {
      const corBase = cores.some((c) => c.id === x.corBase) ? x.corBase : cores[0]?.id ?? null;
      const capInicial = b.modo === "blocos" ? caps.find((k) => k.tipo === "letra") ?? caps[0] ?? null : null;
      const corTecla = (capInicial ? coresDaPeca(m, capInicial.cores) : coresAtivas).find((c) => c.id !== corBase)?.id ?? primeiraCor;
      const layout = b.layouts.includes(x.layout ?? "fileira") ? x.layout ?? "fileira" : b.layouts[0] ?? "fileira";
      const geral = {
        ...x, baseId: id, kitId: null, corBase, layout,
        perfil: x.perfil ?? perfis[0]?.id, textura: x.textura ?? texturas[0]?.id, fonte: x.fonte ?? fontes[0]?.id,
        peso: x.peso ?? ("negrito" as Peso), tamanhoLetra: x.tamanhoLetra ?? 100, lado: x.lado ?? ("esquerda" as Lado), deslocamento: x.deslocamento ?? 0,
      };
      if (b.modo === "texto") return { ...geral, teclas: [{ capId: "", cor: corTecla, legenda: "", corLegenda: corQueContrasta(corTecla) }], linhas: x.linhas?.length ? x.linhas.slice(0, b.maxTeclas) : [""] };
      if (b.modo === "imagem") return { ...geral, teclas: [], forma: x.forma ?? formas[0]?.id ?? null };
      const fixo = LAYOUTS.find((l) => l.id === layout)?.fixo;
      const padrao = "LOVE".slice(0, Math.max(b.minTeclas, Math.min(4, b.maxTeclas)));
      let teclas = x.teclas.length && capDe(x.teclas[0].capId)
        ? x.teclas
        : padrao.split("").map((ch) => ({ capId: capInicial?.id ?? "", cor: corTecla, legenda: capInicial?.tipo === "letra" ? ch : "", corLegenda: corQueContrasta(corTecla) }));
      const alvo = fixo ?? Math.max(b.minTeclas, Math.min(b.maxTeclas, teclas.length));
      teclas = teclas.slice(0, alvo);
      while (teclas.length < alvo) teclas = [...teclas, { ...teclas[teclas.length - 1], legenda: "" }];
      return { ...geral, teclas };
    });
    setSel(0); setAviso("");
    if (b.modo !== "blocos") setVariosNomes(false);
  }
  function mudarLayout(id: LayoutId) {
    if (!base) return;
    const l = LAYOUTS.find((x) => x.id === id)!;
    setE((x) => {
      let teclas = x.teclas;
      if (l.fixo) {
        teclas = Array.from({ length: l.fixo }, (_, i) => {
          const atual = x.teclas[i] ?? x.teclas[0] ?? { capId: "", cor: primeiraCor, legenda: "" };
          return letraCap && l.legendas ? { ...atual, capId: letraCap.id, legenda: l.legendas[i], corLegenda: atual.corLegenda ?? corQueContrasta(atual.cor) } : atual;
        });
      }
      return { ...x, layout: id, teclas, kitId: null };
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
  const mudarTecla = (i: number, parte: Partial<Tecla>) => setE((x) => ({ ...x, kitId: null, teclas: x.teclas.map((tc, j) => (j === i ? { ...tc, ...parte } : tc)) }));
  function escolherModelo(i: number, cap: KeycapMontador) {
    const atual = e.teclas[i];
    const corT = corPadraoTecla(cap, atual?.cor ?? null);
    mudarTecla(i, {
      capId: cap.id, cor: corT, corLegenda: atual?.corLegenda ?? corQueContrasta(corT),
      legenda: cap.tipo === "letra" ? (capDe(atual?.capId ?? "")?.tipo === "letra" && atual?.legenda ? atual.legenda : "A") : cap.tipo === "simbolo" && !cap.simbolo ? (simboloPorEmoji(atual?.legenda ?? "") ? atual!.legenda : "❤") : "",
    });
  }
  const corEmTodas = (corId: string) => setE((x) => ({ ...x, kitId: null, teclas: x.teclas.map((tc) => ({ ...tc, cor: corId })) }));
  const corLetraEmTodas = (corId: string) => setE((x) => ({ ...x, kitId: null, teclas: x.teclas.map((tc) => ({ ...tc, corLegenda: corId })) }));
  function copiarParaTodas(i: number) {
    const modelo = e.teclas[i];
    if (!modelo) return;
    setE((x) => ({ ...x, kitId: null, teclas: x.teclas.map((tc) => ({ ...modelo, legenda: capDe(modelo.capId)?.tipo === "letra" ? tc.legenda || modelo.legenda : modelo.legenda })) }));
    setAviso("✨ Todas as teclas ficaram iguais a esta.");
  }
  function escreverPalavra() {
    if (!base || !letraCap) return;
    const letras = limparLegenda(palavra.replace(/\s+/g, ""), 40).split("");
    if (!letras.length) return setAviso("Digite uma palavra ou nome 😉");
    const fixo = LAYOUTS.find((l) => l.id === e.layout)?.fixo;
    const usadas = letras.slice(0, base.maxTeclas);
    const modeloCor = e.teclas.find((tc) => capDe(tc.capId)?.tipo === "letra") ?? e.teclas[0];
    const corT = corPadraoTecla(letraCap, modeloCor?.cor ?? null);
    setE((x) => ({ ...x, kitId: null, layout: fixo ? "fileira" : x.layout, teclas: usadas.map((ch) => ({ capId: letraCap.id, cor: corT, legenda: ch, corLegenda: modeloCor?.corLegenda ?? corQueContrasta(corT) })) }));
    setSel(0);
    setAviso(letras.length > base.maxTeclas ? `Esse modelo aguenta até ${base.maxTeclas} teclas: ficou “${usadas.join("")}”.` : `✍️ Pronto: ${usadas.length} teclas escrevendo “${usadas.join("")}”.`);
  }
  function usarKit(id: string) {
    const k = m.kits.find((x) => x.id === id);
    const b = k && m.bases.find((x) => x.id === k.baseId);
    if (!k || !b) return;
    const cores = coresDaPeca(m, b.cores);
    setVariosNomes(false);
    setE({
      ...VAZIA, baseId: b.id, corBase: cores.some((c) => c.id === k.corBase) ? k.corBase! : cores[0]?.id ?? null, layout: k.layout ?? "fileira",
      teclas: k.teclas.filter((tc) => capDe(tc.capId)).map((tc) => ({ ...tc })), kitId: k.id,
      perfil: perfis[0]?.id, textura: texturas[0]?.id, fonte: fontes[0]?.id, peso: "negrito", tamanhoLetra: 100, lado: "esquerda", deslocamento: 0,
    });
    setSel(0);
    setAviso(`✨ ${k.nome} escolhido! Pode mudar o que quiser.`);
    document.getElementById("passo-previa")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  async function enviarFoto(arq: File | undefined) {
    if (!arq) return;
    setEnviando(true); setAviso("");
    try {
      const { url } = await enviarArquivo(arq, `publico/${loja.slug}/clickers`);
      setE((x) => ({ ...x, foto: url, forma: null, kitId: null }));
      setAviso("📸 Foto recebida! A gente tira o fundo e transforma no formato do clicker.");
    } catch { setAviso("Não deu para enviar essa foto. Tente uma imagem JPG ou PNG 😉"); }
    setEnviando(false);
  }

  const ficha = () => fichaTecnica(m, escolhaFinal);
  const extras = () => [
    ...ficha(),
    e.corDesejada?.trim() && `Cor desejada: ${e.corDesejada.trim()} (confirmar disponibilidade)`,
    o.qtd > 1 && `Quantidade: ${o.qtd} unidades`,
  ].filter(Boolean) as string[];
  const faltando = () => {
    if (!base) return "Escolha o tipo de clicker primeiro 👆";
    if (variosNomes && !o.nomes.length) return "Escreva pelo menos um nome 🎉";
    if (modo === "texto" && !(e.linhas ?? []).some((l) => l.trim())) return "Escreva o texto do clicker ✍️";
    if (modo === "imagem" && !e.foto && !e.forma) return "Escolha um formato ou mande sua foto 🖼️";
    return "";
  };
  const resumoNome = () => !base ? "" : modo === "texto" ? `“${(e.linhas ?? []).filter((l) => l.trim()).join(" / ")}”`
    : modo === "imagem" ? (e.foto ? "com sua foto" : m.formas.find((f) => f.id === e.forma)?.nome ?? "")
    : o.nomes.length ? "com nome" : `${o.teclas} ${o.teclas === 1 ? "tecla" : "teclas"}`;

  function adicionar() {
    const f = faltando(); if (f) return setAviso(f);
    const unit = Math.round((o.total / o.qtd) * 100) / 100;
    adicionarAoCarrinho(loja.slug, {
      chave: `clicker|unico|${Date.now()}`, produtoId: "",
      nome: `🖐️ ${o.kit ? o.kit.nome : `${m.marca}: ${base!.nome} ${resumoNome()}`}`,
      opcao: o.nomes.length ? "Lembrancinhas com nome" : "Clicker montado",
      cor: nomeCor(e.corBase) || null, tamanho: null,
      preco: unit, quantidade: o.qtd, prazo: o.sobEncomenda ? "sob encomenda" : null, foto: e.foto ?? base!.foto ?? null,
      observacao: [o.linhas.map((l) => `${l.codigo} ${l.nome}${l.cor ? ` (${l.cor})` : ""} ${l.qtd}x`).join(" + "), ...extras(), o.desconto ? `desconto ${o.pct}%` : ""].filter(Boolean).join("\n"),
      clicker: escolhaFinal,
    });
    window.dispatchEvent(new Event("abrir-carrinho"));
    setAviso("🛒 Foi para a sacola! Quer montar outro? É só mudar as escolhas.");
  }
  function whatsapp() {
    const f = faltando(); if (f) return setAviso(f);
    const msg = [`Olá! Quero este clicker (${m.marca}):`, ...(o.kit ? [`Kit: ${o.kit.nome}`] : []),
      ...o.linhas.map((l) => `• ${l.codigo} ${l.nome}${l.cor ? ` · ${l.cor}` : ""} · ${l.qtd}x`), "", "📋 Ficha:", ...extras(),
      ...(o.desconto ? [`Desconto (${o.pct}%): -${formatarPreco(o.desconto)}`] : []), `Total estimado: ${formatarPreco(o.total)}`, "", `🔗 Ver a montagem: ${linkMontagem()}`].join("\n");
    window.open(linkWhatsApp(loja.whatsapp, msg), "_blank");
  }
  const linkMontagem = () => `${window.location.origin}/${loja.slug}/clickers?montagem=${codificarMontagem(escolhaFinal)}`;
  async function baixar3mf() {
    const f = faltando(); if (f) return setAviso(f);
    setGerando(true); setAviso("🧊 Gerando o arquivo 3D... (pode levar alguns segundos)");
    try {
      const { gerar3mf, baixarArquivo } = await import("@/lib/clicker3mf");
      const r = await gerar3mf(m, escolhaFinal, ficha());
      baixarArquivo(r.arquivo, r.nome);
      setAviso(`✅ Arquivo 3D baixado (${r.pecas} peças).${r.avisos.length ? ` ${r.avisos.join(" ")}` : ""}`);
    } catch (err) { setAviso(`Não deu para gerar o arquivo 3D: ${err instanceof Error ? err.message : "erro"}`); }
    setGerando(false);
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
    guardarSalvas([{ id: String(Date.now()), nome: `${base.nome} ${resumoNome()}`, escolha: escolhaFinal, data: new Date().toLocaleDateString("pt-BR") }, ...salvas].slice(0, 12));
    setAviso("💾 Montagem salva neste aparelho! Ela aparece lá em cima para você continuar depois.");
  }
  function abrirSalva(s: Salva) {
    setE({ ...VAZIA, ...s.escolha }); setVariosNomes(!!s.escolha.nomes?.length); setSel(0); setAviso(`📂 “${s.nome}” carregada.`);
  }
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
    let w = 900, h = vb && vb.width ? (w * vb.height) / vb.width : 300;
    if (h > 700) { w = (w * 700) / h; h = 700; }
    ctx.drawImage(img, 540 - w / 2, 640 - h / 2, w, h);
    ctx.textAlign = "center"; ctx.fillStyle = cor;
    ctx.font = "800 72px 'Baloo 2', system-ui"; ctx.fillText("Olha o que eu montei! ✨", 540, 180);
    ctx.fillStyle = "#3b2a55"; ctx.font = "700 46px system-ui"; ctx.fillText(`${base.nome} ${resumoNome()}`.slice(0, 40), 540, 1060);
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
  const chipOpcao = (chave: string, marcado: boolean, aoClicar: () => void, conteudo: ReactNode) => (
    <button key={chave} type="button" onClick={aoClicar} className="rounded-2xl border-2 px-3 py-2 text-left text-sm" style={marcado ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }}>{conteudo}</button>
  );
  let n = 0;
  const num = () => String(++n);
  const proximaFaixa = [...m.faixasQtd].sort((a, b) => a.min - b.min).find((f) => f.min > o.qtd);
  const teclaSel = e.teclas[sel] ?? null;
  const capSel = teclaSel ? capDe(teclaSel.capId) : null;
  const layoutAtual = LAYOUTS.find((l) => l.id === (e.layout ?? "fileira"));
  const temLetra = modo === "texto" || (modo === "blocos" && (variosNomes || e.teclas.some((tc) => legendaDaTecla(m, tc))));
  const simbolosVisiveis = buscaSim.trim() ? buscarSimbolos(buscaSim) : SIMBOLOS.find((g) => g.id === grupoSim)?.itens ?? [];
  const larguraPrevia = modo === "imagem" ? 220 : modo === "texto" ? 300 : Math.min(320, 110 + colunas(e.layout, teclasDaPrevia.length) * 58);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 text-stone-900 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          {/* 🧭 Como funciona: 3 passos, com o que já foi feito marcado */}
          <ol className="grid grid-cols-3 gap-2 text-center text-xs sm:text-sm">
            {[
              { t: "Escolha o tipo", ok: !!base, alvo: "passo-tipo" },
              { t: "Personalize", ok: !!base && !faltando(), alvo: "passo-personalizar" },
              { t: "Envie o pedido", ok: false, alvo: "passo-previa" },
            ].map((x, i) => (
              <li key={x.t}>
                <button type="button" onClick={() => document.getElementById(x.alvo)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-white px-2 py-2 font-semibold shadow-sm ring-1 ring-black/5"
                  style={x.ok ? { color: cor } : undefined}>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs text-white" style={{ background: x.ok ? "#16a34a" : cor }}>{x.ok ? "✓" : i + 1}</span>
                  {x.t}
                </button>
              </li>
            ))}
          </ol>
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

          {doMes && (
            <button type="button" onClick={() => usarKit(doMes.id)} className="flex w-full flex-wrap items-center gap-3 rounded-3xl p-4 text-left text-white shadow-md" style={{ background: "linear-gradient(120deg,#f59e0b,#ec4899)" }}>
              <span className="rounded-2xl bg-white/90 p-2">{kitPrevia(doMes, Math.min(170, 60 + doMes.teclas.length * 28))}</span>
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
                    <span className="flex h-16 items-center justify-center">{kitPrevia(k, Math.min(150, 50 + colunas(k.layout, k.teclas.length) * 26))}</span>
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

          {/* 1) Tipo de clicker */}
          <section className={`${passo} scroll-mt-4`} id="passo-tipo">
            {titulo(num(), "Que tipo de clicker?")}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {bases.map((b) => {
                const corEx = coresDaPeca(m, b.cores)[0]?.id ?? null;
                const ex: Escolha = { ...VAZIA, corBase: e.baseId === b.id ? e.corBase : corEx, layout: b.layouts[0], linhas: ["Seu nome"], forma: formas[0]?.id ?? null };
                const teclasEx: Tecla[] = b.modo === "texto" ? [{ capId: "", cor: coresDaPeca(m, b.cores)[1]?.id ?? null, legenda: "", corLegenda: null }]
                  : "ABC".slice(0, Math.max(1, Math.min(3, b.maxTeclas))).split("").map((ch) => ({ capId: letraCap?.id ?? "", cor: coresDaPeca(m, b.cores)[1]?.id ?? null, legenda: ch, corLegenda: null }));
                return (
                  <button key={b.id} type="button" onClick={() => escolherBase(b.id)} className="rounded-2xl border-2 p-3 text-left transition-transform hover:-translate-y-0.5"
                    style={e.baseId === b.id ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }}>
                    <div className="flex h-20 items-center justify-center">
                      {b.foto ? <img src={b.foto} alt="" className="h-20 w-auto rounded-xl object-cover" /> : <PreviaClicker {...propsDaPrevia(b, ex, teclasEx)} largura={b.modo === "imagem" ? 80 : 170} />}
                    </div>
                    <b className="mt-1 block text-sm">{ICONE_MODO[b.modo]} {b.nome}</b>
                    {b.descricao && <span className="block text-xs opacity-70">{b.descricao}</span>}
                    <span className="text-xs opacity-60">
                      {b.modo === "blocos" ? `${b.minTeclas === b.maxTeclas ? `${b.minTeclas} teclas` : `de ${b.minTeclas} a ${b.maxTeclas} teclas`} · a partir de ${formatarPreco(b.precoFixo + (b.precoPorTecla + (caps[0]?.preco ?? 0)) * b.minTeclas)}` : `a partir de ${formatarPreco(b.precoFixo)}`}
                    </span>
                    {b.sobEncomenda && <span className="mt-1 block text-[11px] font-semibold text-amber-700">⏳ sob encomenda</span>}
                  </button>
                );
              })}
              {bases.length === 0 && <p className="col-span-full text-sm opacity-60">Em breve! 😊</p>}
            </div>
          </section>
          <div id="passo-personalizar" className="-mt-4 scroll-mt-4" />

          {base && modo === "blocos" && m.lembrancinhas && letraCap && (
            <div className="grid grid-cols-2 gap-2 text-sm">
              <button type="button" onClick={() => setVariosNomes(false)} className="rounded-2xl border-2 bg-white p-3 font-semibold" style={!variosNomes ? { borderColor: cor, color: cor } : {}}>🖐️ Montar um clicker</button>
              <button type="button" onClick={() => { setVariosNomes(true); setE((x) => ({ ...x, layout: "fileira" })); }} className="rounded-2xl border-2 bg-white p-3 font-semibold" style={variosNomes ? { borderColor: cor, color: cor } : {}}>🎉 Vários nomes (lembrancinhas)</button>
            </div>
          )}

          {/* ⌨️ BLOCOS: layout + quantas teclas */}
          {base && modo === "blocos" && !variosNomes && (base.layouts.length > 1 || (!layoutAtual?.fixo && base.maxTeclas > base.minTeclas)) && (
            <section className={passo}>
              {titulo(num(), "Arrumação das teclas", layoutAtual?.fixo ? undefined : `+${formatarPreco(base.precoPorTecla)} por espaço + a tecla`)}
              {base.layouts.length > 1 && (
                <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {LAYOUTS.filter((l) => base.layouts.includes(l.id)).map((l) => (
                    <button key={l.id} type="button" onClick={() => mudarLayout(l.id)} className="rounded-2xl border-2 p-2 text-center text-xs font-semibold"
                      style={(e.layout ?? "fileira") === l.id ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }}>
                      <span className="flex h-10 items-center justify-center">
                        <PreviaClicker corBase="#e7e5e4" teclas={Array.from({ length: l.fixo ?? (l.id === "grade" ? 4 : 3) }, (_, i) => ({ cor: "#ffffff", legenda: l.legendas?.[i] }))} layout={l.id} largura={l.id === "coluna" ? 22 : 56} />
                      </span>
                      {l.nome}
                    </button>
                  ))}
                </div>
              )}
              {!layoutAtual?.fixo && base.maxTeclas > base.minTeclas && (
                <>
                  <p className="mb-1 text-xs font-semibold opacity-70">Quantas teclas?</p>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: base.maxTeclas - base.minTeclas + 1 }, (_, i) => base.minTeclas + i).map((q) => (
                      <button key={q} type="button" onClick={() => mudarN(q)} className="h-11 min-w-11 rounded-xl border-2 px-2 text-lg font-bold"
                        style={e.teclas.length === q ? { background: cor, borderColor: cor, color: "#fff" } : { borderColor: "#e7e5e4" }}>{q}</button>
                    ))}
                  </div>
                </>
              )}
            </section>
          )}

          {/* ⌨️ BLOCOS: cada tecla */}
          {base && modo === "blocos" && !variosNomes && e.teclas.length > 0 && (
            <section className={passo}>
              {titulo(num(), "As teclas", "toque numa tecla para mudar")}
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
                <div className="space-y-2 rounded-2xl bg-stone-50 p-2.5">
                  <div>
                    <p className="text-xs font-semibold">🎨 Mesma cor em todas as teclas</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">{coresAtivas.map((c) => bolinhaCor(`t-${c.id}`, c.hex, c.nome, e.teclas.every((tc) => tc.cor === c.id), () => corEmTodas(c.id), true))}</div>
                  </div>
                  {m.corDaLetra && e.teclas.some((tc) => legendaDaTecla(m, tc)) && (
                    <div>
                      <p className="text-xs font-semibold">🖍️ Cor das letras e símbolos</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">{coresAtivas.map((c) => bolinhaCor(`l-${c.id}`, c.hex, c.nome, e.teclas.every((tc) => tc.corLegenda === c.id), () => corLetraEmTodas(c.id), true))}</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {e.teclas.map((tc, i) => {
                  const marcada = i === sel;
                  return (
                    <button key={i} type="button" onClick={() => setSel(i)} aria-label={`Tecla ${i + 1}`} aria-pressed={marcada}
                      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border-2 text-lg font-extrabold transition-transform"
                      style={{ background: hex(tc.cor) ?? "#eee", borderColor: marcada ? "#1c1917" : "#00000014", transform: marcada ? "translateY(-3px)" : "none", boxShadow: marcada ? `0 0 0 3px ${cor}55` : "inset 0 -5px 0 #00000018" }}>
                      <span className="leading-none" style={{ color: hex(tc.corLegenda) ?? (escura(hex(tc.cor) ?? "#eeeeee") ? "#fff" : "#2b2b2e") }}>{legendaDaTecla(m, tc) || " "}</span>
                      <span className="text-[9px] font-semibold opacity-60">{i + 1}</span>
                    </button>
                  );
                })}
              </div>

              {teclaSel && (
                <div className="mt-3 rounded-2xl border p-3" style={{ borderColor: `${cor}44` }}>
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="text-sm">Tecla {sel + 1} de {e.teclas.length}</b>
                    <span className="flex-1" />
                    {sel > 0 && <button type="button" onClick={() => setSel(sel - 1)} className="rounded-full border px-2.5 py-1 text-xs">← anterior</button>}
                    {sel < e.teclas.length - 1 && <button type="button" onClick={() => setSel(sel + 1)} className="rounded-full border px-2.5 py-1 text-xs">próxima →</button>}
                    {e.teclas.length > 1 && <button type="button" onClick={() => copiarParaTodas(sel)} className="rounded-full border px-2.5 py-1 text-xs">📋 Igual em todas</button>}
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                    {caps.map((cap) => (
                      <button key={cap.id} type="button" onClick={() => escolherModelo(sel, cap)} className="rounded-xl border-2 p-1.5 text-center"
                        style={teclaSel.capId === cap.id ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }}>
                        <span className="mx-auto flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-stone-100 text-lg font-extrabold" style={{ boxShadow: "inset 0 -4px 0 #00000014" }}>
                          {cap.foto ? <img src={cap.foto} alt="" className="h-full w-full object-cover" /> : cap.tipo === "letra" ? "Aa" : cap.tipo === "simbolo" ? cap.simbolo || "❤" : ""}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-semibold leading-tight">{cap.nome}</span>
                        <span className="block text-[10px] opacity-60">{formatarPreco(cap.preco)}{cap.sobEncomenda ? " ⏳" : ""}</span>
                      </button>
                    ))}
                  </div>
                  {capSel?.tipo === "letra" && (
                    <label className="mt-3 block text-sm font-semibold">O que vai escrito
                      <input value={teclaSel.legenda} maxLength={m.maxLegenda} onChange={(ev) => mudarTecla(sel, { legenda: limparLegenda(ev.target.value, m.maxLegenda) })}
                        placeholder="Ex.: A" className="mt-1 w-full rounded-xl border bg-white px-3 py-2 text-xl font-extrabold uppercase tracking-widest" />
                      <span className="text-xs font-normal opacity-60">Até {m.maxLegenda} {m.maxLegenda === 1 ? "caractere" : "caracteres"} por tecla.</span>
                    </label>
                  )}
                  {capSel?.tipo === "simbolo" && !capSel.simbolo && (
                    <div className="mt-3">
                      <p className="text-sm font-semibold">Símbolo: {simboloPorEmoji(teclaSel.legenda)?.n ?? "escolha"}</p>
                      <input value={buscaSim} onChange={(ev) => setBuscaSim(ev.target.value)} placeholder="🔎 Procurar: pata, coração, bola..." className="mt-1 w-full rounded-xl border bg-white px-3 py-2 text-sm" />
                      {!buscaSim.trim() && (
                        <div className="mt-2 flex gap-1 overflow-x-auto pb-1">
                          {SIMBOLOS.map((g) => <button key={g.id} type="button" onClick={() => setGrupoSim(g.id)} className="shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold" style={grupoSim === g.id ? { background: cor, color: "#fff", borderColor: cor } : {}}>{g.nome}</button>)}
                        </div>
                      )}
                      <div className="mt-2 grid grid-cols-8 gap-1 sm:grid-cols-10">
                        {simbolosVisiveis.map((s) => (
                          <button key={s.e + s.n} type="button" title={s.n} onClick={() => mudarTecla(sel, { legenda: s.e })} className="flex aspect-square items-center justify-center rounded-lg border text-xl"
                            style={teclaSel.legenda === s.e ? { borderColor: cor, background: `${cor}18` } : {}}>{s.e}</button>
                        ))}
                        {simbolosVisiveis.length === 0 && <p className="col-span-full text-xs opacity-60">Não achei 😕 — escreva no campo “queria outra cor?” o desenho que você quer.</p>}
                      </div>
                      <p className="mt-1 text-[11px] opacity-60">Na peça o símbolo sai numa cor só (a cor do desenho que você escolher).</p>
                    </div>
                  )}
                  {capSel?.tipo === "simbolo" && m.ajusteLetra && (
                    <label className="mt-3 block text-xs font-semibold">Tamanho do símbolo: {teclaSel.tamanho ?? 100}%{(teclaSel.tamanho ?? 100) > 115 ? " (transborda a tecla)" : ""}
                      <input type="range" min={60} max={140} step={5} value={teclaSel.tamanho ?? 100} onChange={(ev) => mudarTecla(sel, { tamanho: Number(ev.target.value) })} className="mt-1 w-full" style={{ accentColor: cor }} />
                    </label>
                  )}
                  {capSel && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold opacity-70">Cor da tecla: {nomeCor(teclaSel.cor)}</p>
                        <div className="mt-1 flex flex-wrap gap-1.5">{coresDaPeca(m, capSel.cores).map((c) => bolinhaCor(c.id, c.hex, c.nome, teclaSel.cor === c.id, () => mudarTecla(sel, { cor: c.id }), true))}</div>
                      </div>
                      {m.corDaLetra && capSel.tipo !== "lisa" && (
                        <div>
                          <p className="text-xs font-semibold opacity-70">Cor da {capSel.tipo === "letra" ? "letra" : "figura"}: {nomeCor(teclaSel.corLegenda) || "automática"}</p>
                          <div className="mt-1 flex flex-wrap gap-1.5">{coresAtivas.map((c) => bolinhaCor(`cl-${c.id}`, c.hex, c.nome, teclaSel.corLegenda === c.id, () => mudarTecla(sel, { corLegenda: c.id }), true))}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* 🎉 Lembrancinhas */}
          {base && modo === "blocos" && variosNomes && letraCap && (
            <section className={passo}>
              {titulo(num(), "Os nomes", `${formatarPreco(base.precoPorTecla + letraCap.preco)} por letra`)}
              <textarea rows={6} value={(e.nomes ?? []).join("\n")} onChange={(ev) => setE((x) => ({ ...x, nomes: ev.target.value.split("\n").map((l) => l.slice(0, base.maxTeclas + 2)).slice(0, 200) }))}
                placeholder={"Um nome por linha:\nAna\nPedro\nLaura"} className="w-full rounded-xl border bg-white px-3 py-2 font-semibold uppercase" />
              <p className="mt-1 text-xs opacity-60">🎒 Escolas, festas e aniversários: cada nome vira um clicker com uma tecla por letra (até {base.maxTeclas} letras). {o.nomes.length ? `${o.nomes.length} nomes.` : ""}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold opacity-70">Cor das teclas</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">{coresDaPeca(m, letraCap.cores).map((c) => bolinhaCor(c.id, c.hex, c.nome, e.teclas[0]?.cor === c.id, () => setE((x) => ({ ...x, teclas: (x.teclas.length ? x.teclas : [{ capId: letraCap.id, cor: c.id, legenda: "" }]).map((tc) => ({ ...tc, cor: c.id })) })), true))}</div>
                </div>
                {m.corDaLetra && (
                  <div>
                    <p className="text-xs font-semibold opacity-70">Cor das letras</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">{coresAtivas.map((c) => bolinhaCor(`n-${c.id}`, c.hex, c.nome, e.teclas[0]?.corLegenda === c.id, () => corLetraEmTodas(c.id), true))}</div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 🔤 TEXTO */}
          {base && modo === "texto" && (
            <section className={passo}>
              {titulo(num(), "O texto", base.maxTeclas > 1 && base.precoPorTecla ? `+${formatarPreco(base.precoPorTecla)} por linha a mais` : undefined)}
              <div className="space-y-2">
                {(e.linhas ?? [""]).map((l, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-14 text-xs font-semibold opacity-60">Linha {i + 1}</span>
                    <input value={l} maxLength={m.maxLetrasTexto} onChange={(ev) => setE((x) => ({ ...x, kitId: null, linhas: (x.linhas ?? [""]).map((y, j) => (j === i ? limparLinha(ev.target.value, m.maxLetrasTexto) : y)) }))}
                      placeholder={i === 0 ? "Ex.: Custom" : "Ex.: Text"} className="min-w-0 flex-1 rounded-xl border bg-white px-3 py-2 text-lg font-bold" />
                    {i > 0 && <button type="button" onClick={() => setE((x) => ({ ...x, linhas: (x.linhas ?? []).filter((_, j) => j !== i) }))} className="rounded-lg px-2 py-1 text-stone-500" aria-label="Tirar linha">✕</button>}
                  </div>
                ))}
                {(e.linhas ?? []).length < base.maxTeclas && <button type="button" onClick={() => setE((x) => ({ ...x, linhas: [...(x.linhas ?? [""]), ""] }))} className="text-sm font-semibold" style={{ color: cor }}>➕ Mais uma linha</button>}
                <p className="text-[11px] opacity-60">Até {m.maxLetrasTexto} letras por linha. Vira uma tecla grandona, que clica inteira.</p>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold opacity-70">Cor da tecla: {nomeCor(e.teclas[0]?.cor)}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">{coresAtivas.map((c) => bolinhaCor(`tx-${c.id}`, c.hex, c.nome, e.teclas[0]?.cor === c.id, () => mudarTecla(0, { cor: c.id }), true))}</div>
                </div>
                {m.corDaLetra && (
                  <div>
                    <p className="text-xs font-semibold opacity-70">Cor da letra: {nomeCor(e.teclas[0]?.corLegenda) || "automática"}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">{coresAtivas.map((c) => bolinhaCor(`tl-${c.id}`, c.hex, c.nome, e.teclas[0]?.corLegenda === c.id, () => mudarTecla(0, { corLegenda: c.id }), true))}</div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 🖼️ IMAGEM */}
          {base && modo === "imagem" && (
            <section className={passo}>
              {titulo(num(), "O formato")}
              {[...new Set(formas.map((f) => f.grupo))].map((g) => (
                <div key={g} className="mb-3">
                  <p className="mb-1 text-xs font-bold uppercase tracking-wide opacity-50">{g}</p>
                  <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                    {formas.filter((f) => f.grupo === g).map((f) => (
                      <button key={f.id} type="button" onClick={() => setE((x) => ({ ...x, forma: f.id, foto: null, kitId: null }))} className="rounded-xl border-2 p-1.5 text-center"
                        style={e.forma === f.id && !e.foto ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }}>
                        <span className="flex h-10 items-center justify-center text-3xl">{f.foto ? <img src={f.foto} alt="" className="h-10 w-10 object-contain" /> : f.emoji}</span>
                        <span className="block text-[10px] font-semibold leading-tight">{f.nome}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <label className="mt-2 flex cursor-pointer flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed p-3 text-sm" style={{ borderColor: e.foto ? cor : `${cor}55`, background: e.foto ? `${cor}0d` : undefined }}>
                <span className="text-3xl">📸</span>
                <span className="min-w-0 flex-1"><b className="block">{e.foto ? "Sua foto foi enviada ✓" : enviando ? "Enviando..." : "Mandar minha foto ou desenho"}</b>
                  <span className="text-xs opacity-70">Pet, logo, desenho da criança... A gente tira o fundo e transforma no formato.{base.extraFoto ? ` (+${formatarPreco(base.extraFoto)})` : ""}</span></span>
                <input type="file" accept="image/*" className="hidden" disabled={enviando} onChange={(ev) => enviarFoto(ev.target.files?.[0])} />
              </label>
            </section>
          )}

          {/* 🎨 Acabamento */}
          {base && (
            <section className={passo}>
              {titulo(num(), "Acabamento")}
              {coresBase.length > 0 && (
                <>
                  <p className="text-xs font-semibold opacity-70">Cor do corpo{modo === "imagem" ? " (a borda em volta do desenho)" : ""}: {nomeCor(e.corBase)}</p>
                  <div className="mt-1 flex flex-wrap gap-2">{coresBase.map((c) => bolinhaCor(c.id, c.hex, c.nome, e.corBase === c.id, () => setE((x) => ({ ...x, corBase: c.id }))))}</div>
                </>
              )}
              {texturas.length > 1 && (
                <>
                  <p className="mt-4 text-xs font-semibold opacity-70">Textura do lado de fora</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {texturas.map((t) => chipOpcao(t.id, texturaDe(m, e)?.id === t.id, () => setE((x) => ({ ...x, textura: t.id })),
                      <><b className="block">{t.nome}</b><span className="text-[11px] opacity-60">{t.acrescimo ? `+${formatarPreco(t.acrescimo)}` : "incluso"}</span></>))}
                  </div>
                </>
              )}
              {modo !== "imagem" && perfis.length > 1 && (
                <>
                  <p className="mt-4 text-xs font-semibold opacity-70">Altura da tecla</p>
                  <div className="mt-1 grid gap-2 sm:grid-cols-2">
                    {perfis.map((pf) => chipOpcao(pf.id, perfilDe(m, e)?.id === pf.id, () => setE((x) => ({ ...x, perfil: pf.id })),
                      <><b className="block">{pf.nome} <span className="text-[11px] font-normal opacity-60">{pf.acrescimo ? `+${formatarPreco(pf.acrescimo)}${modo === "blocos" ? "/tecla" : ""}` : "incluso"}</span></b>{pf.descricao && <span className="text-[11px] opacity-70">{pf.descricao}</span>}</>))}
                  </div>
                </>
              )}
              {temLetra && fontes.length > 0 && (
                <>
                  <p className="mt-4 text-xs font-semibold opacity-70">Letra</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {fontes.map((ft) => chipOpcao(ft.id, fonteDe(m, e)?.id === ft.id, () => setE((x) => ({ ...x, fonte: ft.id })), <span style={{ fontFamily: ft.css, fontWeight: 700 }}>{ft.nome} Aa</span>))}
                  </div>
                  {m.ajusteLetra && (
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      <div className="flex gap-1">
                        {(["normal", "negrito", "extra"] as Peso[]).map((p) => (
                          <button key={p} type="button" onClick={() => setE((x) => ({ ...x, peso: p }))} className="flex-1 rounded-xl border-2 px-2 py-1.5 text-xs"
                            style={{ fontWeight: p === "normal" ? 500 : p === "negrito" ? 750 : 900, ...((e.peso ?? "negrito") === p ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }) }}>{p === "extra" ? "Bem grossa" : p === "negrito" ? "Grossa" : "Fina"}</button>
                        ))}
                      </div>
                      <label className="text-xs font-semibold">Tamanho da letra: {e.tamanhoLetra ?? 100}%
                        <input type="range" min={60} max={130} step={5} value={e.tamanhoLetra ?? 100} onChange={(ev) => setE((x) => ({ ...x, tamanhoLetra: Number(ev.target.value) }))} className="w-full" style={{ accentColor: cor }} />
                      </label>
                    </div>
                  )}
                </>
              )}
              {base.chaveiro && m.ladoChaveiro && (
                <>
                  <p className="mt-4 text-xs font-semibold opacity-70">🔑 Onde fica a argola do chaveiro</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {LADOS.map((l) => (
                      <button key={l.id} type="button" onClick={() => setE((x) => ({ ...x, lado: l.id, deslocamento: 0 }))} className="rounded-xl border-2 px-3 py-1.5 text-xs font-semibold"
                        style={(e.lado ?? "esquerda") === l.id ? { borderColor: cor, background: `${cor}12` } : { borderColor: "#e7e5e4" }}>{l.nome}</button>
                    ))}
                    <span className="ml-2 flex items-center gap-1 text-xs">
                      <button type="button" onClick={() => setE((x) => ({ ...x, deslocamento: Math.max(-30, (x.deslocamento ?? 0) - 2) }))} className="h-7 w-7 rounded-lg border" aria-label="Mover para um lado">←</button>
                      <b className="w-12 text-center">{e.deslocamento ?? 0} mm</b>
                      <button type="button" onClick={() => setE((x) => ({ ...x, deslocamento: Math.min(30, (x.deslocamento ?? 0) + 2) }))} className="h-7 w-7 rounded-lg border" aria-label="Mover para o outro lado">→</button>
                    </span>
                  </div>
                </>
              )}
              {m.corDesejada && (
                <label className="mt-4 block text-sm">
                  <span className="font-semibold">🎨 Queria outra cor ou outro desenho?</span> <span className="opacity-60">Escreva aqui — a gente confirma no WhatsApp.</span>
                  <input value={e.corDesejada ?? ""} maxLength={80} onChange={(ev) => setE((x) => ({ ...x, corDesejada: ev.target.value }))} placeholder="Ex.: rosa bebê, ou um desenho de tubarão" className="mt-1 w-full rounded-xl border bg-white px-3 py-2" />
                </label>
              )}
            </section>
          )}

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
            {base && (modo !== "blocos" || teclasDaPrevia.length > 0) ? (
              <>
                <div className="flex justify-center overflow-x-auto py-2" ref={previa}>
                  <PreviaClicker {...propsDaPrevia(base, e, teclasDaPrevia)} layout={variosNomes ? "fileira" : e.layout} largura={larguraPrevia} />
                </div>
                <p className="text-xs opacity-60">Prévia ilustrativa — a peça real é impressa em 3D e clica de verdade 💜</p>
                <div className="mt-2 flex justify-center gap-2">
                  <button type="button" onClick={compartilharPrevia} className="rounded-full border px-3 py-1.5 text-xs font-semibold">📸 Compartilhar</button>
                  <button type="button" onClick={salvar} className="rounded-full border px-3 py-1.5 text-xs font-semibold">💾 Salvar montagem</button>
                </div>
              </>
            ) : <p className="py-10 text-sm opacity-60">{base ? "Escreva um nome para ver a prévia ✨" : "Escolha o tipo de clicker para ver a prévia ✨"}</p>}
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
            {base && (
              <details className="mt-2 text-left text-xs">
                <summary className="cursor-pointer font-semibold opacity-70">📋 Ficha do seu clicker</summary>
                <ul className="mt-1 space-y-0.5 opacity-80">{ficha().map((l, i) => <li key={i}>• {l}</li>)}</ul>
              </details>
            )}
            {aviso && <p className="mt-2 rounded-xl bg-amber-50 p-2 text-sm text-amber-900">{aviso}</p>}
            <button type="button" onClick={adicionar} className="mt-3 w-full rounded-2xl p-3 font-bold text-white shadow" style={{ background: cor }}>
              🛒 Adicionar à sacola
              <span className="block text-xs font-normal opacity-90">Você finaliza depois, junto com outros produtos</span>
            </button>
            {loja.whatsapp && (
              <button type="button" onClick={whatsapp} className="mt-2 w-full rounded-2xl bg-[#25D366] p-3 font-bold text-white">
                📲 Pedir só este no WhatsApp
                <span className="block text-xs font-normal opacity-90">Abre a conversa com a ficha e a prévia prontas</span>
              </button>
            )}
            {daLoja && (
              <button type="button" onClick={baixar3mf} disabled={gerando} className="mt-2 w-full rounded-2xl border-2 border-dashed p-2 text-sm font-semibold disabled:opacity-50" title="Só aparece para quem está logado no painel">
                {gerando ? "🧊 Gerando..." : "🧊 Baixar arquivo 3D (.3mf) — só a loja vê"}
              </button>
            )}
            {m.prazo && <p className="mt-2 text-center text-xs opacity-60">⏳ {m.prazo}</p>}
          </section>
          {m.aviso && <p className="rounded-2xl bg-amber-50 p-3 text-xs text-amber-900">⚠️ {m.aviso}</p>}
        </aside>

        {base && (
          <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white/95 p-3 backdrop-blur lg:hidden">
            {aviso && <p className="mb-2 rounded-xl bg-amber-50 px-2 py-1 text-xs text-amber-900">{aviso}</p>}
            <div className="flex items-center gap-3">
            {/* mini prévia: no celular a prévia grande fica lá embaixo — esta acompanha cada mudança */}
            {(modo !== "blocos" || teclasDaPrevia.length > 0) && (
              <button type="button" aria-label="Ver a prévia grande" onClick={() => document.getElementById("passo-previa")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-100">
                <PreviaClicker {...propsDaPrevia(base, e, teclasDaPrevia)} layout={variosNomes ? "fileira" : e.layout} largura={72} rotulo="Mini prévia" />
              </button>
            )}
            <span className="flex-1 text-sm">Total <b className="text-lg" style={{ color: cor }}>{formatarPreco(o.total)}</b>{descontoQtd(m, o.qtd) ? <span className="ml-1 text-xs text-green-700">-{o.pct}%</span> : null}</span>
            <button type="button" onClick={adicionar} className="rounded-xl px-4 py-2.5 font-bold text-white" style={{ background: cor }}>🛒 Adicionar</button>
            </div>
          </div>
        )}
      </div>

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
