"use client";
// =====================================================================
// 🖐️ PAINEL — MONTE SEU CLICKER (endereço: /admin/vitraforma/montador)
// Igual ao Gerador de Clicker: 🎨 Cores · 🧱 Modelos (⌨️ teclas/blocos,
//   🔤 texto, 🖼️ imagem) · ⌨️ Teclas (lisa, letra, símbolo) · 🛠️ Opções
//   (perfil da tecla, textura, fontes, argola) · 🖼️ Formatos · 🎁 Kits
// Tudo salva junto no botão "Salvar alterações" lá embaixo.
// A página do cliente fica em /vitraforma/clickers (atalho: /clickers).
// =====================================================================
import { useParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import AreaAdmin from "@/components/admin/AreaAdmin";
import AbasLoja from "@/components/admin/AbasLoja";
import CampoImagem from "@/components/admin/CampoImagem";
import { BarraSalvar, Bloco, Interruptor, type Mensagem } from "@/components/admin/Campos";
import PreviaClicker from "@/components/PreviaClicker";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { lojaPeloSlug, type LojaResumo } from "@/lib/admin";
import { formatarPreco } from "@/lib/formato";
import { EXEMPLO, LAYOUTS, legendaDaTecla, lerMontador, limparLegenda, novoId, type KeycapMontador, type LayoutId, type ModoClicker, type Montador, type Opcao, type Tecla, type TipoKeycap } from "@/lib/montador";
import { FORMAS_PADRAO } from "@/lib/simbolos";

const inp = "rounded-lg border bg-white px-2 py-1.5 text-sm text-stone-900";
const num = (v: string) => Number(v.replace(",", ".")) || 0;
const inteiro = (v: string, min = 0) => Math.max(min, Number(v.replace(/\D/g, "")) || 0);
const VAZIO: Montador = { ...EXEMPLO, ativo: false, cores: [], bases: [], keycaps: [], complementos: [], kits: [], galeria: [] };
const TIPOS: { id: TipoKeycap; nome: string }[] = [{ id: "lisa", nome: "Lisa" }, { id: "letra", nome: "Letra (cliente escreve)" }, { id: "simbolo", nome: "Símbolo" }];
const MODOS: { id: ModoClicker; nome: string }[] = [{ id: "blocos", nome: "⌨️ Teclas (blocos)" }, { id: "texto", nome: "🔤 Texto (tecla grande)" }, { id: "imagem", nome: "🖼️ Imagem (formato)" }];

export default function PainelMontador() {
  return <AreaAdmin>{() => <Conteudo />}</AreaAdmin>;
}

function Conteudo() {
  const { slug } = useParams<{ slug: string }>();
  const [loja, setLoja] = useState<LojaResumo | null>(null);
  const [m, setM] = useState<Montador | null>(null);
  const [eraAntigo, setEraAntigo] = useState(false);
  const [faltaSql, setFaltaSql] = useState(false);
  const [msg, setMsg] = useState<Mensagem>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    lojaPeloSlug(slug).then((l) => {
      setLoja(l);
      if (!l) return;
      supabaseNavegador().from("lojas").select("montador").eq("id", l.id).maybeSingle()
        .then(({ data, error }: { data: { montador: unknown } | null; error: unknown }) => {
          if (error) return setFaltaSql(true);
          const bruto = data?.montador as object | null;
          setEraAntigo(!!bruto && (bruto as { versao?: number }).versao !== 3);
          setM(lerMontador(data?.montador) ?? VAZIO);
        });
    });
  }, [slug]);

  if (!loja) return <p className="opacity-60">Carregando...</p>;
  const cor = loja.cor ?? "#6b3fd4";
  if (faltaSql) return <><AbasLoja slug={slug} nome={loja.nome} cor={cor} /><p className="rounded-xl bg-amber-50 p-4 text-amber-900">⚠️ Rode a att 35 ma online store no Supabase (SQL Editor) para usar o montador.</p></>;
  if (!m) return <p className="opacity-60">Carregando...</p>;

  type Lista = "cores" | "bases" | "keycaps" | "complementos" | "kits" | "galeria" | "formas";
  const mudar = (parte: Partial<Montador>) => { setM({ ...m, ...parte }); setMsg(null); };
  const mudarItem = <K extends Lista>(lista: K, id: string, parte: Partial<Montador[K][number]>) =>
    mudar({ [lista]: (m[lista] as { id: string }[]).map((x) => (x.id === id ? { ...x, ...parte } : x)) } as Partial<Montador>);
  const remover = (lista: Lista, id: string) => {
    if (!confirm("Remover este item?")) return;
    mudar({ [lista]: (m[lista] as { id: string }[]).filter((x) => x.id !== id) } as Partial<Montador>);
  };
  const proximoCodigo = (prefixo: string, lista: { codigo: string }[]) => `${prefixo}-${String(lista.filter((x) => x.codigo.startsWith(prefixo)).length + 1).padStart(3, "0")}`;
  const hex = (id: string | null | undefined) => m.cores.find((c) => c.id === id)?.hex ?? "#eeeeee";
  const capDe = (id: string) => m.keycaps.find((k) => k.id === id);
  const mudarOpcao = (lista: "perfis" | "texturas" | "fontes", id: string, parte: Partial<Opcao>) => mudar({ [lista]: m[lista].map((x) => (x.id === id ? { ...x, ...parte } : x)) } as Partial<Montador>);
  const opcoes = (lista: "perfis" | "texturas" | "fontes", porTecla: string) => (
    <div className="grid gap-2 sm:grid-cols-2">
      {m[lista].map((x) => (
        <div key={x.id} className="flex flex-wrap items-center gap-2 rounded-xl border bg-stone-50 p-2 text-sm" style={{ opacity: x.ativo ? 1 : 0.55 }}>
          {check("", x.ativo, (v) => mudarOpcao(lista, x.id, { ativo: v }))}
          <input className={`${inp} min-w-0 flex-1`} value={x.nome} onChange={(e) => mudarOpcao(lista, x.id, { nome: e.target.value })} style={x.css ? { fontFamily: x.css, fontWeight: 700 } : undefined} />
          <span className="text-[11px] opacity-50">{x.en}</span>
          {lista !== "fontes" && <label className="flex items-center gap-1 text-xs">+R$<input className={`${inp} w-14`} inputMode="decimal" defaultValue={x.acrescimo} onBlur={(e) => mudarOpcao(lista, x.id, { acrescimo: num(e.target.value) })} />{porTecla}</label>}
        </div>
      ))}
    </div>
  );

  async function salvar() {
    setSalvando(true);
    const { error } = await supabaseNavegador().from("lojas").update({ montador: m }).eq("id", loja!.id);
    setSalvando(false);
    if (!error) setEraAntigo(false);
    setMsg(error ? { tipo: "erro", texto: error.message } : { tipo: "ok", texto: "✓ Montador salvo! Já está valendo na loja." });
  }

  // (funções comuns, não componentes: assim o campo não perde o foco ao digitar)
  const escolherCores = (ids: string[], aoMudar: (ids: string[]) => void) => (
    <div className="flex flex-wrap items-center gap-1">
      <span className="text-xs opacity-60">Cores:</span>
      {m.cores.filter((c) => c.ativa).map((c) => {
        const marcada = ids.includes(c.id);
        return <button key={c.id} type="button" title={c.nome} onClick={() => aoMudar(marcada ? ids.filter((x) => x !== c.id) : [...ids, c.id])}
          className="h-6 w-6 rounded-full border-2" style={{ background: c.hex, borderColor: marcada ? "#1c1917" : "#e7e5e4", opacity: ids.length && !marcada ? 0.35 : 1 }} />;
      })}
      <span className="text-[11px] opacity-50">{ids.length ? `${ids.length} escolhidas` : "todas"}</span>
    </div>
  );
  const linha = (chave: string, aoRemover: () => void, children: ReactNode) => (
    <div key={chave} className="relative space-y-2 rounded-2xl border bg-stone-50 p-3 pr-10">
      {children}
      <button type="button" onClick={aoRemover} className="absolute right-2 top-2 rounded-lg px-2 py-1 text-red-600 hover:bg-red-50" aria-label="Remover">🗑️</button>
    </div>
  );
  const check = (rotulo: string, v: boolean, f: (v: boolean) => void) => <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={v} onChange={(e) => f(e.target.checked)} /> {rotulo}</label>;
  const precoDoKit = (k: Montador["kits"][number]) => {
    const b = m.bases.find((x) => x.id === k.baseId);
    if (!b) return 0;
    const bruto = b.precoFixo + b.precoPorTecla * k.teclas.length + k.teclas.reduce((s, tc) => s + (capDe(tc.capId)?.preco ?? 0), 0);
    return bruto - Math.round(bruto * k.desconto) / 100;
  };

  return (
    <>
      <AbasLoja slug={slug} nome={loja.nome} cor={cor} />

      {eraAntigo && (
        <p className="mb-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
          🔄 <b>O montador mudou para o modelo do Gerador de Clicker</b> (teclas, texto e imagem, com perfil, textura, fontes e argola). Já deixamos um exemplo pronto aqui embaixo — confira os preços e toque em <b>Salvar alterações</b>.
        </p>
      )}

      <Bloco titulo="🖐️ Monte seu clicker">
        <Interruptor rotulo="Montador ligado na loja" ajuda="Ligado: aparece a aba no menu, a faixa na loja e a página /clickers." ligado={m.ativo} aoMudar={(v) => mudar({ ativo: v })} />
        <div className="flex flex-wrap gap-2 text-sm">
          <a href={`/${slug}/clickers`} target="_blank" className="rounded-full border px-3 py-1.5">👁️ Ver como o cliente</a>
          <button type="button" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/${slug}/clickers`).catch(() => {}); setMsg({ tipo: "ok", texto: "🔗 Link copiado!" }); }} className="rounded-full border px-3 py-1.5">🔗 Copiar link</button>
          <button type="button" onClick={() => { if (m.bases.length && !confirm("Trocar bases, teclas, cores e kits pelo exemplo?")) return; mudar({ ...EXEMPLO, ativo: m.ativo, galeria: m.galeria, titulo: m.titulo, marca: m.marca }); }} className="rounded-full border px-3 py-1.5">✨ Carregar exemplo</button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-sm font-semibold">Título da aba<input className={`${inp} mt-1 w-full`} value={m.titulo} onChange={(e) => mudar({ titulo: e.target.value })} /></label>
          <label className="text-sm font-semibold">Marca<input className={`${inp} mt-1 w-full`} value={m.marca} onChange={(e) => mudar({ marca: e.target.value })} /></label>
        </div>
        <label className="block text-sm font-semibold">Frase<input className={`${inp} mt-1 w-full`} value={m.subtitulo} onChange={(e) => mudar({ subtitulo: e.target.value })} /></label>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-sm font-semibold">Prazo<input className={`${inp} mt-1 w-full`} value={m.prazo} onChange={(e) => mudar({ prazo: e.target.value })} /></label>
          <label className="text-sm font-semibold">Aviso de segurança<input className={`${inp} mt-1 w-full`} value={m.aviso} onChange={(e) => mudar({ aviso: e.target.value })} /></label>
        </div>
      </Bloco>

      <Bloco titulo={`🎨 Cores disponíveis (${m.cores.filter((c) => c.ativa).length})`}>
        <p className="text-xs opacity-60">Só as cores de filamento que vocês têm. Desmarque “tem” quando acabar — some da loja na hora.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {m.cores.map((c) => (
            <div key={c.id} className="flex items-center gap-2 rounded-xl border bg-stone-50 p-2">
              <input type="color" value={c.hex} onChange={(e) => mudarItem("cores", c.id, { hex: e.target.value })} className="h-9 w-10 cursor-pointer rounded" />
              <input className={`${inp} min-w-0 flex-1`} value={c.nome} onChange={(e) => mudarItem("cores", c.id, { nome: e.target.value })} />
              {check("tem", c.ativa, (v) => mudarItem("cores", c.id, { ativa: v }))}
              <button type="button" onClick={() => remover("cores", c.id)} className="text-red-600">🗑️</button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => mudar({ cores: [...m.cores, { id: novoId(), nome: "Nova cor", hex: "#cccccc", ativa: true }] })} className="rounded-full border px-3 py-1.5 text-sm">➕ Cor</button>
      </Bloco>

      <Bloco titulo={`🧱 Modelos de clicker (${m.bases.length})`}>
        <p className="text-xs opacity-60"><b>⌨️ Teclas</b>: preço fixo + preço por espaço × nº de teclas (as teclas são cobradas à parte). <b>🔤 Texto</b>: uma tecla grande com 1–2 linhas. <b>🖼️ Imagem</b>: a peça no formato de um desenho (lista de formatos lá embaixo) ou da foto do cliente.</p>
        {m.bases.map((b) => (
          linha(b.id, () => remover("bases", b.id), <>
            <div className="flex flex-wrap items-center gap-3">
              <PreviaClicker modo={b.modo} corBase={hex(m.cores.find((c) => c.ativa)?.id)} teclas={Array.from({ length: Math.min(4, Math.max(1, b.minTeclas)) }, () => ({ cor: "#f1f1f1" }))} layout={b.layouts[0]} linhas={["Texto"]} forma={m.formas[0]?.emoji} chaveiro={b.chaveiro} largura={b.modo === "imagem" ? 70 : 160} />
              <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-3">
                <input className={`${inp} sm:col-span-2`} value={b.nome} onChange={(e) => mudarItem("bases", b.id, { nome: e.target.value })} placeholder="Nome" />
                <input className={inp} value={b.codigo} onChange={(e) => mudarItem("bases", b.id, { codigo: e.target.value.toUpperCase() })} placeholder="Código" />
                <input className={`${inp} sm:col-span-3`} value={b.descricao ?? ""} onChange={(e) => mudarItem("bases", b.id, { descricao: e.target.value })} placeholder="Descrição curtinha (ex.: com argola)" />
              </div>
            </div>
            <select className={inp} value={b.modo} onChange={(e) => mudarItem("bases", b.id, { modo: e.target.value as ModoClicker, ...(e.target.value === "texto" ? { minTeclas: 1, maxTeclas: 2 } : e.target.value === "imagem" ? { minTeclas: 1, maxTeclas: 1, precoPorTecla: 0 } : {}) })}>{MODOS.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</select>
            {b.modo === "imagem" ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-xs">Preço R$<input className={`${inp} mt-0.5 w-full`} inputMode="decimal" defaultValue={b.precoFixo} onBlur={(e) => mudarItem("bases", b.id, { precoFixo: num(e.target.value) })} /></label>
                <label className="text-xs">A mais com a foto do cliente R$<input className={`${inp} mt-0.5 w-full`} inputMode="decimal" defaultValue={b.extraFoto ?? 0} onBlur={(e) => mudarItem("bases", b.id, { extraFoto: num(e.target.value) })} /></label>
              </div>
            ) : b.modo === "texto" ? (
              <div className="grid gap-2 sm:grid-cols-3">
                <label className="text-xs">Preço (1 linha) R$<input className={`${inp} mt-0.5 w-full`} inputMode="decimal" defaultValue={b.precoFixo} onBlur={(e) => mudarItem("bases", b.id, { precoFixo: num(e.target.value) })} /></label>
                <label className="text-xs">Cada linha a mais R$<input className={`${inp} mt-0.5 w-full`} inputMode="decimal" defaultValue={b.precoPorTecla} onBlur={(e) => mudarItem("bases", b.id, { precoPorTecla: num(e.target.value) })} /></label>
                <label className="text-xs">Máx. linhas<input className={`${inp} mt-0.5 w-full`} inputMode="numeric" value={b.maxTeclas} onChange={(e) => mudarItem("bases", b.id, { maxTeclas: Math.min(3, inteiro(e.target.value, 1)) })} /></label>
              </div>
            ) : (<>
            <div className="grid gap-2 sm:grid-cols-4">
              <label className="text-xs">Preço fixo R$<input className={`${inp} mt-0.5 w-full`} inputMode="decimal" defaultValue={b.precoFixo} onBlur={(e) => mudarItem("bases", b.id, { precoFixo: num(e.target.value) })} /></label>
              <label className="text-xs">Por espaço R$<input className={`${inp} mt-0.5 w-full`} inputMode="decimal" defaultValue={b.precoPorTecla} onBlur={(e) => mudarItem("bases", b.id, { precoPorTecla: num(e.target.value) })} /></label>
              <label className="text-xs">Mín. teclas<input className={`${inp} mt-0.5 w-full`} inputMode="numeric" value={b.minTeclas} onChange={(e) => mudarItem("bases", b.id, { minTeclas: Math.min(inteiro(e.target.value, 1), b.maxTeclas) })} /></label>
              <label className="text-xs">Máx. teclas<input className={`${inp} mt-0.5 w-full`} inputMode="numeric" value={b.maxTeclas} onChange={(e) => mudarItem("bases", b.id, { maxTeclas: Math.min(20, inteiro(e.target.value, 1)) })} /></label>
            </div>
            <div className="flex flex-wrap items-center gap-3"><span className="text-xs opacity-60">Arrumações:</span>
              {LAYOUTS.map((l) => check(l.nome, b.layouts.includes(l.id), (v) => mudarItem("bases", b.id, { layouts: v ? [...b.layouts, l.id] : b.layouts.filter((x) => x !== l.id) })))}
            </div>
            </>)}
            {escolherCores(b.cores, (ids) => mudarItem("bases", b.id, { cores: ids }))}
            <div className="flex flex-wrap gap-3">
              {check("Ativa", b.ativa, (v) => mudarItem("bases", b.id, { ativa: v }))}
              {check("🔑 Chaveiro (com argola)", b.chaveiro, (v) => mudarItem("bases", b.id, { chaveiro: v }))}
              {check("⏳ Sob encomenda", b.sobEncomenda, (v) => mudarItem("bases", b.id, { sobEncomenda: v }))}
            </div>
            <details className="text-xs"><summary className="cursor-pointer opacity-70">📷 Foto real da base (opcional — aparece no card do modelo)</summary>
              <CampoImagem rotulo="Foto" valor={b.foto ?? null} pasta="clickers" aoMudar={(url) => mudarItem("bases", b.id, { foto: url })} dica="Fundo claro" recorte={{ proporcao: 1, largura: 800 }} />
            </details>
          </>)
        ))}
        <button type="button" onClick={() => mudar({ bases: [...m.bases, { id: novoId(), codigo: proximoCodigo("VC-BL", m.bases), nome: "Novo modelo", modo: "blocos", precoFixo: 8, precoPorTecla: 3, minTeclas: 1, maxTeclas: 10, layouts: ["fileira"], cores: [], chaveiro: true, ativa: true, sobEncomenda: false }] })}
          className="rounded-full border px-3 py-1.5 text-sm">➕ Modelo</button>
      </Bloco>

      <Bloco titulo={`⌨️ Teclas / keycaps (${m.keycaps.length})`}>
        <p className="text-xs opacity-60"><b>Lisa</b>: sem nada. <b>Letra</b>: o cliente escreve (até {m.maxLegenda} caracteres). <b>Símbolo</b>: com o campo vazio, o cliente escolhe na biblioteca (coração, patinha, bola, notas...); com um símbolo, a tecla já vem com ele.</p>
        <label className="flex items-center gap-2 text-sm font-semibold">Caracteres por tecla com letra
          <input className={`${inp} w-14`} inputMode="numeric" value={m.maxLegenda} onChange={(e) => mudar({ maxLegenda: Math.min(4, inteiro(e.target.value, 1)) })} />
          <span className="text-xs font-normal opacity-60">1 = só “A”; 3 = dá para “ESC”, “OK”</span>
        </label>
        {m.keycaps.map((k) => (
          linha(k.id, () => remover("keycaps", k.id), <>
            <div className="grid items-center gap-2 sm:grid-cols-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl font-extrabold shadow-[inset_0_-5px_0_#00000018] ring-1 ring-black/10">{k.foto ? <img src={k.foto} alt="" className="h-full w-full rounded-xl object-cover" /> : k.tipo === "letra" ? "Aa" : k.tipo === "simbolo" ? k.simbolo || "🔣" : ""}</span>
              <input className={`${inp} sm:col-span-2`} value={k.nome} onChange={(e) => mudarItem("keycaps", k.id, { nome: e.target.value })} placeholder="Nome" />
              <input className={inp} value={k.codigo} onChange={(e) => mudarItem("keycaps", k.id, { codigo: e.target.value.toUpperCase() })} placeholder="Código" />
              <label className="flex items-center gap-1 text-xs">R$<input className={`${inp} w-full`} inputMode="decimal" defaultValue={k.preco} onBlur={(e) => mudarItem("keycaps", k.id, { preco: num(e.target.value) })} /></label>
              <select className={inp} value={k.tipo} onChange={(e) => mudarItem("keycaps", k.id, { tipo: e.target.value as TipoKeycap })}>{TIPOS.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</select>
            </div>
            {k.tipo === "simbolo" && (
              <label className="flex items-center gap-2 text-xs">Símbolo fixo (vazio = cliente escolhe)<input className={`${inp} w-16 text-center text-lg`} value={k.simbolo} maxLength={4} onChange={(e) => mudarItem("keycaps", k.id, { simbolo: e.target.value })} /> <span className="opacity-60">ex.: ❤ ★ 🐾 ⚡ ☺</span></label>
            )}
            {escolherCores(k.cores, (ids) => mudarItem("keycaps", k.id, { cores: ids }))}
            <div className="flex flex-wrap gap-3">
              {check("Ativa", k.ativa, (v) => mudarItem("keycaps", k.id, { ativa: v }))}
              {check("⏳ Sob encomenda", k.sobEncomenda, (v) => mudarItem("keycaps", k.id, { sobEncomenda: v }))}
            </div>
            <details className="text-xs"><summary className="cursor-pointer opacity-70">📷 Foto da tecla real (opcional)</summary>
              <CampoImagem rotulo="Foto" valor={k.foto ?? null} pasta="clickers" aoMudar={(url) => mudarItem("keycaps", k.id, { foto: url })} dica="Quadrada" recorte={{ proporcao: 1, largura: 500 }} />
            </details>
          </>)
        ))}
        <div className="flex flex-wrap gap-2">
          {TIPOS.map((t) => (
            <button key={t.id} type="button" onClick={() => mudar({ keycaps: [...m.keycaps, { id: novoId(), codigo: proximoCodigo("VC-KC", m.keycaps), nome: t.id === "lisa" ? "Lisa" : t.id === "letra" ? "Letra" : "Símbolo", tipo: t.id, simbolo: "", preco: t.id === "lisa" ? 3 : t.id === "letra" ? 4 : 4.5, cores: [], ativa: true, sobEncomenda: false } satisfies KeycapMontador] })}
              className="rounded-full border px-3 py-1.5 text-sm">➕ Tecla {t.id === "lisa" ? "lisa" : t.id === "letra" ? "com letra" : "com símbolo"}</button>
          ))}
        </div>
      </Bloco>

      <Bloco titulo={`🔗 Complementos (${m.complementos.length})`}>
        <p className="text-xs opacity-60">Mosquetão, corrente, pingente... o cliente escolhe se quiser (até 3 de cada).</p>
        {m.complementos.map((c) => (
          linha(c.id, () => remover("complementos", c.id), <>
            <div className="grid gap-2 sm:grid-cols-5">
              <input className={`${inp} text-center text-lg`} value={c.emoji} maxLength={4} onChange={(e) => mudarItem("complementos", c.id, { emoji: e.target.value })} aria-label="Emoji" />
              <input className={`${inp} sm:col-span-2`} value={c.nome} onChange={(e) => mudarItem("complementos", c.id, { nome: e.target.value })} placeholder="Nome" />
              <input className={inp} value={c.codigo} onChange={(e) => mudarItem("complementos", c.id, { codigo: e.target.value.toUpperCase() })} placeholder="Código" />
              <label className="flex items-center gap-1 text-xs">R$<input className={`${inp} w-full`} inputMode="decimal" defaultValue={c.preco} onBlur={(e) => mudarItem("complementos", c.id, { preco: num(e.target.value) })} /></label>
            </div>
            {check("Ativo", c.ativa, (v) => mudarItem("complementos", c.id, { ativa: v }))}
          </>)
        ))}
        <button type="button" onClick={() => mudar({ complementos: [...m.complementos, { id: novoId(), codigo: proximoCodigo("VC-CP", m.complementos), nome: "Novo complemento", emoji: "🔗", preco: 2, ativa: true }] })} className="rounded-full border px-3 py-1.5 text-sm">➕ Complemento</button>
      </Bloco>

      <Bloco titulo="🛠️ Opções do gerador (o que o cliente pode ajustar)">
        <p className="text-xs opacity-60">Os mesmos ajustes do Gerador de Clicker (nome do gerador em cinza). Desmarque o que vocês não fazem — some da loja. O acréscimo entra no preço.</p>
        <p className="text-sm font-semibold">Altura da tecla (perfil da keycap)</p>
        {opcoes("perfis", "/tecla")}
        <p className="text-sm font-semibold">Textura do lado de fora do corpo</p>
        {opcoes("texturas", "/peça")}
        <p className="text-sm font-semibold">Fontes das letras</p>
        {opcoes("fontes", "")}
        <div className="grid gap-2 sm:grid-cols-2">
          <Interruptor rotulo="🔑 Cliente escolhe o lado da argola" ajuda="Esquerda, direita, em cima ou embaixo, e quantos mm para o lado." ligado={m.ladoChaveiro} aoMudar={(v) => mudar({ ladoChaveiro: v })} />
          <Interruptor rotulo="🖍️ Cliente escolhe a cor da letra" ajuda="A letra/símbolo numa cor diferente da tecla." ligado={m.corDaLetra} aoMudar={(v) => mudar({ corDaLetra: v })} />
          <Interruptor rotulo="🔠 Tamanho e grossura da letra" ajuda="Letra fina/grossa, tamanho da letra e do símbolo (pode transbordar)." ligado={m.ajusteLetra} aoMudar={(v) => mudar({ ajusteLetra: v })} />
          <label className="text-sm font-semibold">Letras por linha no clicker de texto<input className={`${inp} mt-1 w-20`} inputMode="numeric" value={m.maxLetrasTexto} onChange={(e) => mudar({ maxLetrasTexto: Math.min(20, inteiro(e.target.value, 1)) })} /></label>
        </div>
        <div className="rounded-2xl border bg-stone-50 p-3 text-sm">
          <b>🧊 Arquivo 3D (.3mf)</b>
          <p className="mt-1 text-xs opacity-70">Em cada pedido de clicker aparece “⬇️ Arquivo 3D”: baixa as peças prontas para o fatiador (corpo, tampa do fundo e teclas com a letra embutida em outra cor). Low profile usa switch Kailh Choc; Tradicional usa switch MX. Imprima um de teste: se a tecla ou o switch ficarem justos, aumente a folga; se ficarem frouxos, diminua.</p>
          <label className="mt-2 flex items-center gap-2 font-semibold">Folga dos encaixes (mm)
            <input type="number" min={0} max={0.6} step={0.05} className={`${inp} w-24`} value={m.folga3d ?? 0.15} onChange={(e) => mudar({ folga3d: Math.max(0, Math.min(0.6, Number(e.target.value) || 0)) })} />
          </label>
        </div>
      </Bloco>

      <Bloco titulo={`🖼️ Formatos do clicker por imagem (${m.formas.filter((x) => x.ativa).length})`}>
        <p className="text-xs opacity-60">Os desenhos prontos que o cliente escolhe (a peça toma a forma do desenho). O emoji é só para a prévia — se quiser, ponha a foto da peça real.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {m.formas.map((x) => (
            <div key={x.id} className="flex flex-wrap items-center gap-2 rounded-xl border bg-stone-50 p-2 text-sm" style={{ opacity: x.ativa ? 1 : 0.55 }}>
              {check("", x.ativa, (v) => mudarItem("formas", x.id, { ativa: v }))}
              <input className={`${inp} w-12 text-center text-lg`} value={x.emoji} maxLength={4} onChange={(e) => mudarItem("formas", x.id, { emoji: e.target.value })} aria-label="Emoji" />
              <input className={`${inp} min-w-0 flex-1`} value={x.nome} onChange={(e) => mudarItem("formas", x.id, { nome: e.target.value })} />
              <input className={`${inp} w-24`} value={x.grupo} onChange={(e) => mudarItem("formas", x.id, { grupo: e.target.value })} placeholder="Grupo" />
              <button type="button" onClick={() => remover("formas", x.id)} className="text-red-600">🗑️</button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => mudar({ formas: [...m.formas, { id: novoId(), nome: "Novo formato", emoji: "✿", grupo: "Fofinhos", ativa: true }] })} className="rounded-full border px-3 py-1.5 text-sm">➕ Formato</button>
          <button type="button" onClick={() => mudar({ formas: [...m.formas, ...FORMAS_PADRAO.filter((p) => !m.formas.some((x) => x.id === p.id))] })} className="rounded-full border px-3 py-1.5 text-sm">↩️ Repor os formatos padrão</button>
        </div>
      </Bloco>

      <Bloco titulo={`🎁 Kits prontos (${m.kits.length})`}>
        <p className="text-xs opacity-60">Para quem não quer montar do zero. O cliente toca no kit e tudo já vem escolhido, com o desconto. Monte as teclas do kit aqui embaixo.</p>
        {m.kits.map((k) => {
          const b = m.bases.find((x) => x.id === k.baseId);
          const mudarTeclas = (teclas: Tecla[]) => mudarItem("kits", k.id, { teclas });
          const letra = m.keycaps.find((x) => x.tipo === "letra");
          return linha(k.id, () => remover("kits", k.id), <>
            <div className="flex flex-wrap items-center gap-3">
              <PreviaClicker corBase={hex(k.corBase)} teclas={k.teclas.map((tc) => ({ cor: hex(tc.cor), legenda: legendaDaTecla(m, tc), corLegenda: tc.corLegenda ? hex(tc.corLegenda) : null }))} layout={k.layout} chaveiro={b?.chaveiro} largura={Math.min(260, 70 + k.teclas.length * 40)} />
              <span className="text-sm">Preço do kit: <b>{formatarPreco(precoDoKit(k))}</b></span>
            </div>
            <div className="grid gap-2 sm:grid-cols-4">
              <input className={inp} value={k.nome} onChange={(e) => mudarItem("kits", k.id, { nome: e.target.value })} placeholder="Nome do kit" />
              <input className={`${inp} sm:col-span-2`} value={k.descricao} onChange={(e) => mudarItem("kits", k.id, { descricao: e.target.value })} placeholder="Descrição curtinha" />
              <label className="flex items-center gap-1 text-xs">Desconto %<input className={`${inp} w-full`} inputMode="numeric" value={k.desconto} onChange={(e) => mudarItem("kits", k.id, { desconto: inteiro(e.target.value) })} /></label>
              <select className={inp} value={k.baseId} onChange={(e) => mudarItem("kits", k.id, { baseId: e.target.value })}>{m.bases.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</select>
              <select className={inp} value={k.corBase ?? ""} onChange={(e) => mudarItem("kits", k.id, { corBase: e.target.value })}><option value="">Cor da base…</option>{m.cores.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
              <select className={inp} value={k.layout ?? "fileira"} onChange={(e) => mudarItem("kits", k.id, { layout: e.target.value as LayoutId })}>{LAYOUTS.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}</select>
              {check("Ativo", k.ativo, (v) => mudarItem("kits", k.id, { ativo: v }))}
              {check("🌟 Clicker do mês", !!k.doMes, (v) => mudar({ kits: m.kits.map((x) => ({ ...x, doMes: x.id === k.id ? v : false })) }))}
            </div>
            {/* Teclas do kit */}
            <div className="space-y-1.5">
              {k.teclas.map((tc, i) => {
                const cap = capDe(tc.capId);
                return (
                  <div key={i} className="flex flex-wrap items-center gap-1.5 rounded-xl bg-white p-1.5 text-xs">
                    <b className="w-5 text-center">{i + 1}</b>
                    <select className={inp} value={tc.capId} onChange={(e) => mudarTeclas(k.teclas.map((x, j) => (j === i ? { ...x, capId: e.target.value } : x)))}>{m.keycaps.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
                    <select className={inp} value={tc.cor ?? ""} onChange={(e) => mudarTeclas(k.teclas.map((x, j) => (j === i ? { ...x, cor: e.target.value } : x)))}>{m.cores.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
                    <select className={inp} value={tc.corLegenda ?? ""} onChange={(e) => mudarTeclas(k.teclas.map((x, j) => (j === i ? { ...x, corLegenda: e.target.value || null } : x)))} title="Cor da letra/símbolo"><option value="">letra: auto</option>{m.cores.map((c) => <option key={c.id} value={c.id}>letra {c.nome}</option>)}</select>
                    {cap?.tipo === "simbolo" && !cap.simbolo && <input className={`${inp} w-14 text-center text-lg`} value={tc.legenda} maxLength={4} onChange={(e) => mudarTeclas(k.teclas.map((x, j) => (j === i ? { ...x, legenda: e.target.value } : x)))} placeholder="❤" />}
                    {cap?.tipo === "letra" && <input className={`${inp} w-16 text-center font-bold uppercase`} value={tc.legenda} maxLength={m.maxLegenda} onChange={(e) => mudarTeclas(k.teclas.map((x, j) => (j === i ? { ...x, legenda: limparLegenda(e.target.value, m.maxLegenda) } : x)))} placeholder="A" />}
                    <button type="button" onClick={() => mudarTeclas(k.teclas.filter((_, j) => j !== i))} className="ml-auto px-1 text-red-600" aria-label="Tirar tecla">✕</button>
                  </div>
                );
              })}
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={!m.keycaps.length || (b ? k.teclas.length >= b.maxTeclas : false)} onClick={() => mudarTeclas([...k.teclas, { ...(k.teclas[k.teclas.length - 1] ?? { capId: m.keycaps[0]?.id ?? "", cor: m.cores[0]?.id ?? null, legenda: "" }) }])} className="rounded-full border px-3 py-1 text-xs disabled:opacity-40">➕ Tecla</button>
                {letra && (
                  <button type="button" onClick={() => { const p = prompt("Palavra (uma tecla por letra):"); if (!p) return; const corL = k.teclas[0]?.cor ?? m.cores[0]?.id ?? null; mudarTeclas(limparLegenda(p.replace(/\s+/g, ""), b?.maxTeclas ?? 10).split("").map((ch) => ({ capId: letra.id, cor: corL, legenda: ch }))); }}
                    className="rounded-full border px-3 py-1 text-xs">✍️ Escrever palavra</button>
                )}
              </div>
            </div>
          </>);
        })}
        <button type="button" disabled={!m.bases.length || !m.keycaps.length} onClick={() => mudar({ kits: [...m.kits, { id: novoId(), nome: "Novo kit", descricao: "", baseId: m.bases[0]?.id ?? "", corBase: m.cores[0]?.id, teclas: [{ capId: m.keycaps[0]?.id ?? "", cor: m.cores[0]?.id ?? null, legenda: "" }], desconto: 10, ativo: true }] })} className="rounded-full border px-3 py-1.5 text-sm disabled:opacity-40">➕ Kit</button>
      </Bloco>

      <Bloco titulo="🎁 Surpreenda-me, 📦 quantidade e 🎉 lembrancinhas">
        <Interruptor rotulo="🎁 Botão “Surpreenda-me”" ajuda="O cliente paga um preço fixo e vocês montam um surpresa (pode ter o nome)." ligado={m.surpresa.ativo} aoMudar={(v) => mudar({ surpresa: { ...m.surpresa, ativo: v } })} />
        {m.surpresa.ativo && (
          <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
            <label className="text-sm font-semibold">Preço (R$)<input className={`${inp} mt-1 w-full`} inputMode="decimal" defaultValue={m.surpresa.preco} onBlur={(e) => mudar({ surpresa: { ...m.surpresa, preco: num(e.target.value) } })} /></label>
            <label className="text-sm font-semibold">Texto<input className={`${inp} mt-1 w-full`} value={m.surpresa.descricao} onChange={(e) => mudar({ surpresa: { ...m.surpresa, descricao: e.target.value } })} /></label>
          </div>
        )}
        <div>
          <p className="text-sm font-semibold">📦 Desconto por quantidade (unidades iguais)</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {m.faixasQtd.map((f, i) => (
              <span key={i} className="flex items-center gap-1 rounded-xl border bg-stone-50 p-1.5 text-xs">
                a partir de<input className={`${inp} w-12`} inputMode="numeric" value={f.min} onChange={(e) => mudar({ faixasQtd: m.faixasQtd.map((x, j) => (j === i ? { ...x, min: inteiro(e.target.value, 1) } : x)) })} />un →
                <input className={`${inp} w-12`} inputMode="numeric" value={f.pct} onChange={(e) => mudar({ faixasQtd: m.faixasQtd.map((x, j) => (j === i ? { ...x, pct: inteiro(e.target.value) } : x)) })} />% off
                <button type="button" onClick={() => mudar({ faixasQtd: m.faixasQtd.filter((_, j) => j !== i) })} className="text-red-600">✕</button>
              </span>
            ))}
            <button type="button" onClick={() => mudar({ faixasQtd: [...m.faixasQtd, { min: 30, pct: 25 }] })} className="rounded-full border px-3 py-1 text-xs">➕ Faixa</button>
          </div>
          <p className="mt-1 text-xs opacity-60">Kit e quantidade não somam: vale o maior desconto.</p>
        </div>
        <Interruptor rotulo="🎉 Lembrancinhas (vários nomes)" ajuda="Escolas e festas: o cliente cola a lista de nomes e cada nome vira um clicker com uma tecla por letra." ligado={m.lembrancinhas} aoMudar={(v) => mudar({ lembrancinhas: v })} />
        <Interruptor rotulo="🎨 Cliente pode pedir outra cor" ajuda="Campo “queria outra cor?” — vocês confirmam no WhatsApp se tem." ligado={m.corDesejada} aoMudar={(v) => mudar({ corDesejada: v })} />
        <label className="block text-sm font-semibold">🧸 Cartão de cuidados (vai impresso no pacote, com QR “monte outro”)
          <textarea rows={3} className={`${inp} mt-1 w-full`} value={m.cuidados} onChange={(e) => mudar({ cuidados: e.target.value })} />
        </label>
        <label className="block text-sm font-semibold">🎟️ Cupom impresso no cartão (para voltar a comprar)
          <input className={`${inp} mt-1 w-full uppercase`} value={m.cupomVolta ?? ""} onChange={(e) => mudar({ cupomVolta: e.target.value.toUpperCase().replace(/\s/g, "") })} placeholder="VOLTEI (crie o cupom em Cupons)" />
        </label>
      </Bloco>

      <Bloco titulo={`📸 Clickers reais de clientes (${m.galeria.length})`}>
        <p className="text-xs opacity-60">Fotos das peças que já saíram — aparecem no fim da página do montador, como prova e inspiração.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {m.galeria.map((g) => (
            <div key={g.id} className="flex gap-2 rounded-xl border bg-stone-50 p-2">
              <img src={g.foto} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1 space-y-1">
                <input className={`${inp} w-full`} value={g.legenda} placeholder="Legenda (ex.: LOVE rosa na base branca)" onChange={(e) => mudarItem("galeria", g.id, { legenda: e.target.value })} />
                <input className={`${inp} w-full`} value={g.cliente} placeholder="Cliente (ex.: Ana, 9 anos)" onChange={(e) => mudarItem("galeria", g.id, { cliente: e.target.value })} />
                <div className="flex items-center gap-1 text-amber-500">
                  {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" onClick={() => mudarItem("galeria", g.id, { estrelas: g.estrelas === n ? 0 : n })}>{n <= g.estrelas ? "★" : "☆"}</button>)}
                  <button type="button" onClick={() => remover("galeria", g.id)} className="ml-auto text-red-600">🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <CampoImagem key={m.galeria.length} rotulo="➕ Adicionar foto" valor={null} pasta="clickers" aoMudar={(url) => { if (url) mudar({ galeria: [...m.galeria, { id: novoId(), foto: url, legenda: "", cliente: "", estrelas: 5 }] }); }} dica="Quadrada fica melhor" recorte={{ proporcao: 1, largura: 900 }} />
      </Bloco>

      <BarraSalvar mensagem={msg} salvando={salvando} aoSalvar={salvar} cor={cor} />
    </>
  );
}
