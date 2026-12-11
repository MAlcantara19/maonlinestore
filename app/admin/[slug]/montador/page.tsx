"use client";
// =====================================================================
// 🖐️ PAINEL — MONTE SEU CLICKER (endereço: /admin/vitraforma/montador)
// Aqui você cadastra o que dá para montar:
//   🎨 Cores · 🧩 Peças principais · ⭐ Acessórios · 🔤 Letras · 🎁 Kits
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
import { EXEMPLO, FORMAS, lerMontador, novoId, type AcessorioMontador, type BaseMontador, type KitMontador, type Montador } from "@/lib/montador";

const inp = "rounded-lg border bg-white px-2 py-1.5 text-sm text-stone-900";
const num = (v: string) => Number(v.replace(",", ".")) || 0;
const VAZIO: Montador = { ...EXEMPLO, ativo: false, cores: [], bases: [], acessorios: [], kits: [], galeria: [] };

export default function PainelMontador() {
  return <AreaAdmin>{() => <Conteudo />}</AreaAdmin>;
}

function Conteudo() {
  const { slug } = useParams<{ slug: string }>();
  const [loja, setLoja] = useState<LojaResumo | null>(null);
  const [m, setM] = useState<Montador | null>(null);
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
          setM(lerMontador(data?.montador) ?? VAZIO);
        });
    });
  }, [slug]);

  if (!loja) return <p className="opacity-60">Carregando...</p>;
  const cor = loja.cor ?? "#6b3fd4";
  if (faltaSql) return <><AbasLoja slug={slug} nome={loja.nome} cor={cor} /><p className="rounded-xl bg-amber-50 p-4 text-amber-900">⚠️ Rode a atualização 34 no Supabase (SQL Editor) para usar o montador.</p></>;
  if (!m) return <p className="opacity-60">Carregando...</p>;

  const mudar = (parte: Partial<Montador>) => { setM({ ...m, ...parte }); setMsg(null); };
  const mudarItem = <K extends "cores" | "bases" | "acessorios" | "kits" | "galeria">(lista: K, id: string, parte: Partial<Montador[K][number]>) =>
    mudar({ [lista]: (m[lista] as { id: string }[]).map((x) => (x.id === id ? { ...x, ...parte } : x)) } as Partial<Montador>);
  const remover = (lista: "cores" | "bases" | "acessorios" | "kits" | "galeria", id: string) => {
    if (!confirm("Remover este item?")) return;
    mudar({ [lista]: (m[lista] as { id: string }[]).filter((x) => x.id !== id) } as Partial<Montador>);
  };
  const proximoCodigo = (prefixo: string, lista: { codigo: string }[]) => `${prefixo}-${String(lista.filter((x) => x.codigo.startsWith(prefixo)).length + 1).padStart(3, "0")}`;

  async function salvar() {
    setSalvando(true);
    const { error } = await supabaseNavegador().from("lojas").update({ montador: m }).eq("id", loja!.id);
    setSalvando(false);
    setMsg(error ? { tipo: "erro", texto: error.message } : { tipo: "ok", texto: "✓ Montador salvo! Já está valendo na loja." });
  }

  // Escolher em quais cores uma peça existe (nenhuma marcada = todas)
  // (funções comuns, não componentes: assim o campo não perde o foco ao digitar)
  const escolherCores = (ids: string[], aoMudar: (ids: string[]) => void, semCor?: boolean) => (
    <div className="flex flex-wrap items-center gap-1">
      <span className="text-xs opacity-60">Cores:</span>
      {semCor && <button type="button" onClick={() => aoMudar(ids.includes("-") ? [] : ["-"])} className="rounded-full border px-2 text-xs" style={ids.includes("-") ? { background: "#1c1917", color: "#fff" } : {}}>sem cor</button>}
      {!ids.includes("-") && m.cores.filter((c) => c.ativa).map((c) => {
        const marcada = ids.includes(c.id);
        return <button key={c.id} type="button" title={c.nome} onClick={() => aoMudar(marcada ? ids.filter((x) => x !== c.id) : [...ids, c.id])}
          className="h-6 w-6 rounded-full border-2" style={{ background: c.hex, borderColor: marcada ? "#1c1917" : "#e7e5e4", opacity: ids.length && !marcada ? 0.35 : 1 }} />;
      })}
      {!ids.includes("-") && <span className="text-[11px] opacity-50">{ids.length ? `${ids.length} escolhidas` : "todas"}</span>}
    </div>
  );
  const linha = (chave: string, aoRemover: () => void, children: ReactNode) => (
    <div key={chave} className="relative space-y-2 rounded-2xl border bg-stone-50 p-3 pr-10">
      {children}
      <button type="button" onClick={aoRemover} className="absolute right-2 top-2 rounded-lg px-2 py-1 text-red-600 hover:bg-red-50" aria-label="Remover">🗑️</button>
    </div>
  );
  const check = (rotulo: string, v: boolean, f: (v: boolean) => void) => <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={v} onChange={(e) => f(e.target.checked)} /> {rotulo}</label>;

  return (
    <>
      <AbasLoja slug={slug} nome={loja.nome} cor={cor} />

      <Bloco titulo="🖐️ Monte seu clicker">
        <Interruptor rotulo="Montador ligado na loja" ajuda="Ligado: aparece a aba no menu, a faixa na loja e a página /clickers." ligado={m.ativo} aoMudar={(v) => mudar({ ativo: v })} />
        <div className="flex flex-wrap gap-2 text-sm">
          <a href={`/${slug}/clickers`} target="_blank" className="rounded-full border px-3 py-1.5">👁️ Ver como o cliente</a>
          <button type="button" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/${slug}/clickers`).catch(() => {}); setMsg({ tipo: "ok", texto: "🔗 Link copiado!" }); }} className="rounded-full border px-3 py-1.5">🔗 Copiar link</button>
          <button type="button" onClick={() => { if (m.bases.length && !confirm("Trocar tudo pelo exemplo do projeto?")) return; mudar({ ...EXEMPLO, ativo: m.ativo, galeria: m.galeria }); }} className="rounded-full border px-3 py-1.5">✨ Carregar exemplo do projeto</button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-sm font-semibold">Título da aba<input className={`${inp} mt-1 w-full`} value={m.titulo} onChange={(e) => mudar({ titulo: e.target.value })} /></label>
          <label className="text-sm font-semibold">Marca<input className={`${inp} mt-1 w-full`} value={m.marca} onChange={(e) => mudar({ marca: e.target.value })} /></label>
        </div>
        <label className="block text-sm font-semibold">Frase<input className={`${inp} mt-1 w-full`} value={m.subtitulo} onChange={(e) => mudar({ subtitulo: e.target.value })} /></label>
        <div className="flex flex-wrap gap-4">
          {check("🖐️ Clicker sensorial", m.tipos.clicker, (v) => mudar({ tipos: { ...m.tipos, clicker: v } }))}
          {check("🔑 Chaveiro montável", m.tipos.chaveiro, (v) => mudar({ tipos: { ...m.tipos, chaveiro: v } }))}
        </div>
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

      <Bloco titulo={`🧩 Peças principais (${m.bases.length})`}>
        {m.bases.map((b) => (
          linha(b.id, () => remover("bases", b.id), <>
            <div className="flex gap-3">
              <PreviaClicker forma={b.forma} foto={b.foto} cor={m.cores.find((c) => c.ativa)?.hex ?? "#d6ccff"} simbolos={[]} complementos={[]} chaveiro={b.tipo === "chaveiro"} tamanho={70} />
              <div className="grid flex-1 gap-2 sm:grid-cols-4">
                <input className={`${inp} sm:col-span-2`} value={b.nome} onChange={(e) => mudarItem("bases", b.id, { nome: e.target.value })} placeholder="Nome" />
                <input className={inp} value={b.codigo} onChange={(e) => mudarItem("bases", b.id, { codigo: e.target.value.toUpperCase() })} placeholder="Código" />
                <label className="flex items-center gap-1 text-xs">R$<input className={`${inp} w-full`} inputMode="decimal" defaultValue={b.preco} onBlur={(e) => mudarItem("bases", b.id, { preco: num(e.target.value) })} /></label>
                <select className={inp} value={b.tipo} onChange={(e) => mudarItem("bases", b.id, { tipo: e.target.value as BaseMontador["tipo"] })}><option value="clicker">Clicker</option><option value="chaveiro">Chaveiro</option></select>
                <select className={inp} value={b.forma} onChange={(e) => mudarItem("bases", b.id, { forma: e.target.value as BaseMontador["forma"] })}>{FORMAS.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}</select>
                <label className="flex items-center gap-1 text-xs">Máx. acessórios<input className={`${inp} w-14`} inputMode="numeric" value={b.limite} onChange={(e) => mudarItem("bases", b.id, { limite: Number(e.target.value.replace(/\D/g, "")) || 0 })} /></label>
              </div>
            </div>
            {escolherCores(b.cores, (ids) => mudarItem("bases", b.id, { cores: ids }))}
            <div className="flex flex-wrap gap-3">
              {check("Ativa", b.ativa, (v) => mudarItem("bases", b.id, { ativa: v }))}
              {check("Aceita letras/nome", b.letras, (v) => mudarItem("bases", b.id, { letras: v }))}
              {check("⏳ Sob encomenda", b.sobEncomenda, (v) => mudarItem("bases", b.id, { sobEncomenda: v }))}
            </div>
            <details className="text-xs"><summary className="cursor-pointer opacity-70">📷 Foto da peça (opcional — substitui o desenho)</summary>
              <CampoImagem rotulo="Foto" valor={b.foto ?? null} pasta="clickers" aoMudar={(url) => mudarItem("bases", b.id, { foto: url })} dica="Quadrada, fundo claro" recorte={{ proporcao: 1, largura: 800 }} />
            </details>
          </>)
        ))}
        <button type="button" onClick={() => mudar({ bases: [...m.bases, { id: novoId(), codigo: proximoCodigo("VC-CL", m.bases), nome: "Nova peça", tipo: "clicker", preco: 10, forma: "redondo", limite: 6, cores: [], letras: false, ativa: true, sobEncomenda: false }] })}
          className="rounded-full border px-3 py-1.5 text-sm">➕ Peça principal</button>
      </Bloco>

      <Bloco titulo={`⭐ Acessórios e complementos (${m.acessorios.length})`}>
        <p className="text-xs opacity-60">“Símbolo” vai em cima da peça (coração, estrela, letra especial...). “Complemento” é argola, mosquetão, alça. O emoji é só para a prévia — pode pôr foto.</p>
        {m.acessorios.map((a) => (
          linha(a.id, () => remover("acessorios", a.id), <>
            <div className="grid gap-2 sm:grid-cols-6">
              <input className={`${inp} text-center text-lg`} value={a.emoji} maxLength={4} onChange={(e) => mudarItem("acessorios", a.id, { emoji: e.target.value })} aria-label="Emoji" />
              <input className={`${inp} sm:col-span-2`} value={a.nome} onChange={(e) => mudarItem("acessorios", a.id, { nome: e.target.value })} placeholder="Nome" />
              <input className={inp} value={a.codigo} onChange={(e) => mudarItem("acessorios", a.id, { codigo: e.target.value.toUpperCase() })} placeholder="Código" />
              <label className="flex items-center gap-1 text-xs">R$<input className={`${inp} w-full`} inputMode="decimal" defaultValue={a.preco} onBlur={(e) => mudarItem("acessorios", a.id, { preco: num(e.target.value) })} /></label>
              <select className={inp} value={a.grupo} onChange={(e) => mudarItem("acessorios", a.id, { grupo: e.target.value as AcessorioMontador["grupo"] })}><option value="simbolo">Símbolo</option><option value="complemento">Complemento</option></select>
            </div>
            {escolherCores(a.cores, (ids) => mudarItem("acessorios", a.id, { cores: ids }), true)}
            <div className="flex flex-wrap gap-3">
              {check("Ativo", a.ativa, (v) => mudarItem("acessorios", a.id, { ativa: v }))}
              {check("⏳ Sob encomenda", a.sobEncomenda, (v) => mudarItem("acessorios", a.id, { sobEncomenda: v }))}
            </div>
            <details className="text-xs"><summary className="cursor-pointer opacity-70">📷 Foto (opcional)</summary>
              <CampoImagem rotulo="Foto" valor={a.foto ?? null} pasta="clickers" aoMudar={(url) => mudarItem("acessorios", a.id, { foto: url })} dica="Quadrada" recorte={{ proporcao: 1, largura: 500 }} />
            </details>
          </>)
        ))}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => mudar({ acessorios: [...m.acessorios, { id: novoId(), codigo: proximoCodigo("VC-AC", m.acessorios), nome: "Novo acessório", preco: 2, emoji: "✨", grupo: "simbolo", cores: [], ativa: true, sobEncomenda: false }] })} className="rounded-full border px-3 py-1.5 text-sm">➕ Símbolo</button>
          <button type="button" onClick={() => mudar({ acessorios: [...m.acessorios, { id: novoId(), codigo: proximoCodigo("VC-CP", m.acessorios), nome: "Novo complemento", preco: 2, emoji: "🔗", grupo: "complemento", cores: ["-"], ativa: true, sobEncomenda: false }] })} className="rounded-full border px-3 py-1.5 text-sm">➕ Complemento</button>
        </div>
      </Bloco>

      <Bloco titulo="🔤 Letras / nome">
        <Interruptor rotulo="Cliente pode escrever letras/nome" ajuda="Só nas peças marcadas com “Aceita letras/nome”." ligado={m.letras.ativo} aoMudar={(v) => mudar({ letras: { ...m.letras, ativo: v } })} />
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="text-sm font-semibold">Nome no site<input className={`${inp} mt-1 w-full`} value={m.letras.rotulo} onChange={(e) => mudar({ letras: { ...m.letras, rotulo: e.target.value } })} /></label>
          <label className="text-sm font-semibold">Preço por letra (R$)<input className={`${inp} mt-1 w-full`} inputMode="decimal" defaultValue={m.letras.preco} onBlur={(e) => mudar({ letras: { ...m.letras, preco: num(e.target.value) } })} /></label>
          <label className="text-sm font-semibold">Máximo de letras<input className={`${inp} mt-1 w-full`} inputMode="numeric" value={m.letras.max} onChange={(e) => mudar({ letras: { ...m.letras, max: Number(e.target.value.replace(/\D/g, "")) || 1 } })} /></label>
        </div>
      </Bloco>

      <Bloco titulo={`🎁 Kits prontos (${m.kits.length})`}>
        <p className="text-xs opacity-60">Para quem não quer montar do zero. O cliente toca no kit e tudo já vem escolhido, com o desconto.</p>
        {m.kits.map((k) => (
          linha(k.id, () => remover("kits", k.id), <>
            <div className="grid gap-2 sm:grid-cols-4">
              <input className={inp} value={k.nome} onChange={(e) => mudarItem("kits", k.id, { nome: e.target.value })} placeholder="Nome do kit" />
              <input className={`${inp} sm:col-span-2`} value={k.descricao} onChange={(e) => mudarItem("kits", k.id, { descricao: e.target.value })} placeholder="Descrição curtinha" />
              <label className="flex items-center gap-1 text-xs">Desconto %<input className={`${inp} w-full`} inputMode="numeric" value={k.desconto} onChange={(e) => mudarItem("kits", k.id, { desconto: Number(e.target.value.replace(/\D/g, "")) || 0 })} /></label>
              <select className={inp} value={k.baseId} onChange={(e) => mudarItem("kits", k.id, { baseId: e.target.value })}>{m.bases.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}</select>
              <select className={inp} value={k.corBase ?? ""} onChange={(e) => mudarItem("kits", k.id, { corBase: e.target.value })}><option value="">Cor da peça…</option>{m.cores.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
              <input className={inp} value={k.letras ?? ""} onChange={(e) => mudarItem("kits", k.id, { letras: e.target.value })} placeholder="Letras (opcional)" />
              {check("Ativo", k.ativo, (v) => mudarItem("kits", k.id, { ativo: v }))}
              {check("🌟 Clicker do mês", !!k.doMes, (v) => mudar({ kits: m.kits.map((x) => ({ ...x, doMes: x.id === k.id ? v : false })) }))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {m.acessorios.map((a) => {
                const q = k.acessorios[a.id] ?? 0;
                const mudarQ = (d: number) => { const novo: KitMontador["acessorios"] = { ...k.acessorios, [a.id]: Math.max(0, q + d) }; if (!novo[a.id]) delete novo[a.id]; mudarItem("kits", k.id, { acessorios: novo }); };
                return (
                  <span key={a.id} className="flex items-center gap-1 rounded-full border bg-white px-2 py-0.5 text-xs" style={q ? { borderColor: cor } : { opacity: 0.6 }}>
                    {a.emoji} {a.nome}
                    <button type="button" onClick={() => mudarQ(-1)} className="px-1 font-bold">−</button><b>{q}</b><button type="button" onClick={() => mudarQ(1)} className="px-1 font-bold">+</button>
                  </span>
                );
              })}
            </div>
          </>)
        ))}
        <button type="button" disabled={!m.bases.length} onClick={() => mudar({ kits: [...m.kits, { id: novoId(), nome: "Novo kit", descricao: "", baseId: m.bases[0]?.id ?? "", acessorios: {}, desconto: 10, ativo: true }] })} className="rounded-full border px-3 py-1.5 text-sm disabled:opacity-40">➕ Kit</button>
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
                a partir de<input className={`${inp} w-12`} inputMode="numeric" value={f.min} onChange={(e) => mudar({ faixasQtd: m.faixasQtd.map((x, j) => (j === i ? { ...x, min: Number(e.target.value.replace(/\D/g, "")) || 1 } : x)) })} />un →
                <input className={`${inp} w-12`} inputMode="numeric" value={f.pct} onChange={(e) => mudar({ faixasQtd: m.faixasQtd.map((x, j) => (j === i ? { ...x, pct: Number(e.target.value.replace(/\D/g, "")) || 0 } : x)) })} />% off
                <button type="button" onClick={() => mudar({ faixasQtd: m.faixasQtd.filter((_, j) => j !== i) })} className="text-red-600">✕</button>
              </span>
            ))}
            <button type="button" onClick={() => mudar({ faixasQtd: [...m.faixasQtd, { min: 30, pct: 25 }] })} className="rounded-full border px-3 py-1 text-xs">➕ Faixa</button>
          </div>
          <p className="mt-1 text-xs opacity-60">Kit e quantidade não somam: vale o maior desconto.</p>
        </div>
        <Interruptor rotulo="🎉 Lembrancinhas (vários nomes)" ajuda="Escolas e festas: o cliente cola a lista de nomes e cada nome vira uma peça." ligado={m.lembrancinhas} aoMudar={(v) => mudar({ lembrancinhas: v })} />
        <Interruptor rotulo="🎨 Cliente pode pedir outra cor" ajuda="Campo “queria outra cor?” — vocês confirmam no WhatsApp se tem." ligado={m.corDesejada} aoMudar={(v) => mudar({ corDesejada: v })} />
        <label className="block text-sm font-semibold">🧸 Cartão de cuidados (vai impresso no pacote, com QR “monte outro”)
          <textarea rows={3} className={`${inp} mt-1 w-full`} value={m.cuidados} onChange={(e) => mudar({ cuidados: e.target.value })} />
        </label>
        <label className="block text-sm font-semibold">🎟️ Cupom impresso no cartão (para voltar a comprar)
          <input className={`${inp} mt-1 w-full uppercase`} value={m.cupomVolta ?? ""} onChange={(e) => mudar({ cupomVolta: e.target.value.toUpperCase().replace(/\s/g, "") })} placeholder="VOLTEI (crie o cupom em Cupons)" />
        </label>
      </Bloco>

      <Bloco titulo={`📸 Montagens reais de clientes (${m.galeria.length})`}>
        <p className="text-xs opacity-60">Fotos das peças que já saíram — aparecem no fim da página do montador, como prova e inspiração.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {m.galeria.map((g) => (
            <div key={g.id} className="flex gap-2 rounded-xl border bg-stone-50 p-2">
              <img src={g.foto} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1 space-y-1">
                <input className={`${inp} w-full`} value={g.legenda} placeholder="Legenda (ex.: Pata lilás com nome)" onChange={(e) => mudarItem("galeria", g.id, { legenda: e.target.value })} />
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
