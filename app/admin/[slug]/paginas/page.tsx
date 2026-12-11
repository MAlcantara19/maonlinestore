"use client";
// =====================================================================
// 📄 PAINEL — PÁGINAS DA LOJA (endereço: /admin/vitraforma/paginas)
// Personaliza as páginas extras da loja, num lugar só:
//   💜 Sobre nós e como é feito (história, fotos, passo a passo, dúvidas)
//   🎁 Presente para quem? · 📸 Orçamento por foto · 🤝 Indique e ganhe
//   🔗 Links da bio (Instagram)
//   ⏳ Prazos, taxas e entrega (urgência com taxa, frete, retirada) e
//   ❓ Perguntas frequentes (página /duvidas)
// Cada uma pode ser ligada/desligada e ter título e texto próprios.
// Fica em lojas.paginas (att 40 ma online store) + lojas.sobre.
// =====================================================================
import { useParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import AreaAdmin from "@/components/admin/AreaAdmin";
import AbasLoja from "@/components/admin/AbasLoja";
import CampoImagem from "@/components/admin/CampoImagem";
import { BarraSalvar, Bloco, Interruptor, type Mensagem } from "@/components/admin/Campos";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { lojaPeloSlug, type LojaResumo } from "@/lib/admin";
import { DUVIDAS_PADRAO, ETAPAS_PADRAO, FAQ_PADRAO, POLITICAS_PADRAO, lerPaginas, textoTaxaUrgencia, type PaginaSimples, type Paginas, type Politicas } from "@/lib/paginas";

const inp = "w-full rounded-lg border bg-white px-2 py-1.5 text-sm text-stone-900";

export default function PainelPaginas() {
  return <AreaAdmin>{() => <Conteudo />}</AreaAdmin>;
}

function Conteudo() {
  const { slug } = useParams<{ slug: string }>();
  const [loja, setLoja] = useState<LojaResumo | null>(null);
  const [p, setP] = useState<Paginas | null>(null);
  const [sobre, setSobre] = useState("");
  const [faltaSql, setFaltaSql] = useState(false);
  const [msg, setMsg] = useState<Mensagem>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    lojaPeloSlug(slug).then((l) => {
      setLoja(l);
      if (!l) return;
      const sb = supabaseNavegador();
      sb.from("lojas").select("sobre").eq("id", l.id).maybeSingle().then(({ data }: { data: { sobre?: string | null } | null }) => setSobre(data?.sobre ?? ""));
      sb.from("lojas").select("paginas").eq("id", l.id).maybeSingle().then(({ data, error }: { data: { paginas?: unknown } | null; error: unknown }) => {
        if (error) setFaltaSql(true);
        setP(lerPaginas(error ? null : data?.paginas));
      });
    });
  }, [slug]);

  if (!loja || !p) return <p className="opacity-60">Carregando...</p>;
  const cor = loja.cor ?? "#6b3fd4";
  const mudar = (parte: Partial<Paginas>) => { setP({ ...p, ...parte }); setMsg(null); };
  const mudarSobre = (parte: Partial<Paginas["sobre"]>) => mudar({ sobre: { ...p.sobre, ...parte } });
  const mudarPol = (parte: Partial<Politicas>) => mudar({ politicas: { ...p.politicas, ...parte } });
  const mudarUrg = (parte: Partial<Politicas["urgencia"]>) => mudarPol({ urgencia: { ...p.politicas.urgencia, ...parte } });
  const mudarFaq = (duvidas: Paginas["faq"]["duvidas"]) => mudar({ faq: { ...p.faq, duvidas } });
  const grupos = [...new Set(p.faq.duvidas.map((d) => d.grupo).filter(Boolean))];

  async function salvar() {
    setSalvando(true);
    const sb = supabaseNavegador();
    const r1 = await sb.from("lojas").update({ sobre: sobre.trim() || null }).eq("id", loja!.id);
    const r2 = faltaSql ? { error: null } : await sb.from("lojas").update({ paginas: p }).eq("id", loja!.id);
    setSalvando(false);
    const erro = r1.error ?? r2.error;
    setMsg(erro ? { tipo: "erro", texto: erro.message } : faltaSql
      ? { tipo: "ok", texto: "✓ História salva. Para salvar o resto, rode a att 40 ma online store no Supabase." }
      : { tipo: "ok", texto: "✓ Páginas salvas! Já está valendo na loja." });
  }

  const ver = (caminho: string) => <a href={`/${slug}/${caminho}`} target="_blank" className="rounded-full border px-3 py-1.5 text-sm">👁️ Ver página</a>;
  const mover = <T,>(lista: T[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= lista.length) return lista; const nova = [...lista]; [nova[i], nova[j]] = [nova[j], nova[i]]; return nova; };
  const botoesLinha = (aoSubir: () => void, aoDescer: () => void, aoRemover: () => void) => (
    <div className="flex shrink-0 flex-col gap-1">
      <button type="button" onClick={aoSubir} className="rounded-lg border px-2 text-xs" aria-label="Subir">▲</button>
      <button type="button" onClick={aoDescer} className="rounded-lg border px-2 text-xs" aria-label="Descer">▼</button>
      <button type="button" onClick={aoRemover} className="rounded-lg px-2 text-xs text-red-600" aria-label="Remover">🗑️</button>
    </div>
  );
  const simples = (chave: "presentePara" | "orcamento" | "indique", titulo: string, caminho: string, ajuda: string, extra?: ReactNode) => {
    const v = p[chave];
    const m = (parte: Partial<PaginaSimples>) => mudar({ [chave]: { ...v, ...parte } } as Partial<Paginas>);
    return (
      <Bloco titulo={titulo}>
        <Interruptor rotulo="Página ligada" ajuda={ajuda} ligado={v.ativo} aoMudar={(x) => m({ ativo: x })} />
        {v.ativo && (
          <div className="grid gap-2">
            <label className="text-sm font-semibold">Título<input className={`${inp} mt-1`} value={v.titulo} onChange={(e) => m({ titulo: e.target.value })} /></label>
            <label className="text-sm font-semibold">Texto embaixo do título<textarea rows={2} className={`${inp} mt-1`} value={v.texto} onChange={(e) => m({ texto: e.target.value })} /></label>
          </div>
        )}
        <div className="flex flex-wrap gap-2">{ver(caminho)}{extra}</div>
      </Bloco>
    );
  };

  return (
    <>
      <AbasLoja slug={slug} nome={loja.nome} cor={cor} />
      <p className="mb-4 text-sm opacity-70">Aqui você muda o jeito das páginas extras da loja. Os links para elas já aparecem sozinhos no menu da loja — página desligada some do menu.</p>
      {faltaSql && <p className="mb-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">⚠️ Falta rodar a <b>att 40 ma online store</b> no Supabase (SQL Editor) para salvar as personalizações. Por enquanto só a história da loja é salva.</p>}

      <Bloco titulo="💜 Sobre nós e como é feito">
        <p className="text-xs opacity-60">Uma página só com a história da loja, fotos, o passo a passo de como as peças são feitas e as dúvidas comuns. O endereço antigo “/como-e-feito” vem para cá.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-sm font-semibold">Título<input className={`${inp} mt-1`} value={p.sobre.titulo} onChange={(e) => mudarSobre({ titulo: e.target.value })} /></label>
          <label className="text-sm font-semibold">Frase do topo<input className={`${inp} mt-1`} value={p.sobre.subtitulo} onChange={(e) => mudarSobre({ subtitulo: e.target.value })} /></label>
        </div>
        <label className="block text-sm font-semibold">💜 Nossa história (quem somos, como começou, o que gostamos de fazer)
          <textarea rows={6} className={`${inp} mt-1`} value={sobre} onChange={(e) => { setSobre(e.target.value); setMsg(null); }} placeholder="Ex.: A VitraForma começou em 2024, numa mesa da sala, com uma impressora 3D e muita vontade de criar..." />
        </label>

        <div>
          <p className="text-sm font-semibold">📷 Fotos (da loja, da impressora, da produção) — até 4</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {p.sobre.fotos.map((f, i) => (
              <span key={f} className="relative">
                <img src={f} alt="" className="h-24 w-24 rounded-xl object-cover" />
                <button type="button" onClick={() => mudarSobre({ fotos: p.sobre.fotos.filter((_, j) => j !== i) })} className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 text-xs text-red-600">✕</button>
              </span>
            ))}
          </div>
          {p.sobre.fotos.length < 4 && <CampoImagem key={p.sobre.fotos.length} rotulo="➕ Adicionar foto" valor={null} pasta="paginas" aoMudar={(url) => { if (url) mudarSobre({ fotos: [...p.sobre.fotos, url] }); }} dica="Quadrada fica melhor" recorte={{ proporcao: 1, largura: 1000 }} />}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="flex-1 text-sm font-semibold">🛠️ Como é feito — passo a passo ({p.sobre.etapas.length})</p>
            <button type="button" onClick={() => { if (confirm("Voltar o passo a passo para o texto padrão?")) mudarSobre({ etapas: ETAPAS_PADRAO }); }} className="rounded-full border px-3 py-1 text-xs">↺ Texto padrão</button>
          </div>
          <div className="mt-2 space-y-2">
            {p.sobre.etapas.map((x, i) => (
              <div key={i} className="flex gap-2 rounded-2xl border bg-stone-50 p-2">
                <b className="w-5 pt-2 text-center text-sm opacity-60">{i + 1}</b>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex gap-1.5">
                    <input className={`${inp} w-14 text-center text-lg`} value={x.e} maxLength={4} onChange={(e) => mudarSobre({ etapas: p.sobre.etapas.map((y, j) => (j === i ? { ...y, e: e.target.value } : y)) })} aria-label="Emoji" />
                    <input className={inp} value={x.t} onChange={(e) => mudarSobre({ etapas: p.sobre.etapas.map((y, j) => (j === i ? { ...y, t: e.target.value } : y)) })} placeholder="Título do passo" />
                  </div>
                  <textarea rows={2} className={inp} value={x.d} onChange={(e) => mudarSobre({ etapas: p.sobre.etapas.map((y, j) => (j === i ? { ...y, d: e.target.value } : y)) })} placeholder="Explique o passo" />
                  <details className="text-xs"><summary className="cursor-pointer opacity-70">📷 Foto deste passo {x.foto ? "✓" : "(opcional)"}</summary>
                    <CampoImagem rotulo="Foto" valor={x.foto ?? null} pasta="paginas" aoMudar={(url) => mudarSobre({ etapas: p.sobre.etapas.map((y, j) => (j === i ? { ...y, foto: url } : y)) })} dica="Ex.: a impressora imprimindo" recorte={{ proporcao: 4 / 3, largura: 800 }} />
                  </details>
                </div>
                {botoesLinha(() => mudarSobre({ etapas: mover(p.sobre.etapas, i, -1) }), () => mudarSobre({ etapas: mover(p.sobre.etapas, i, 1) }), () => mudarSobre({ etapas: p.sobre.etapas.filter((_, j) => j !== i) }))}
              </div>
            ))}
          </div>
          <button type="button" onClick={() => mudarSobre({ etapas: [...p.sobre.etapas, { e: "✨", t: "Novo passo", d: "" }] })} className="mt-2 rounded-full border px-3 py-1.5 text-sm">➕ Passo</button>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="flex-1 text-sm font-semibold">❓ Dúvidas comuns ({p.sobre.duvidas.length})</p>
            <button type="button" onClick={() => { if (confirm("Voltar as dúvidas para o texto padrão?")) mudarSobre({ duvidas: DUVIDAS_PADRAO }); }} className="rounded-full border px-3 py-1 text-xs">↺ Texto padrão</button>
          </div>
          <div className="mt-2 space-y-2">
            {p.sobre.duvidas.map((d, i) => (
              <div key={i} className="flex gap-2 rounded-2xl border bg-stone-50 p-2">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <input className={`${inp} font-semibold`} value={d.p} onChange={(e) => mudarSobre({ duvidas: p.sobre.duvidas.map((y, j) => (j === i ? { ...y, p: e.target.value } : y)) })} placeholder="Pergunta" />
                  <textarea rows={2} className={inp} value={d.r} onChange={(e) => mudarSobre({ duvidas: p.sobre.duvidas.map((y, j) => (j === i ? { ...y, r: e.target.value } : y)) })} placeholder="Resposta" />
                </div>
                {botoesLinha(() => mudarSobre({ duvidas: mover(p.sobre.duvidas, i, -1) }), () => mudarSobre({ duvidas: mover(p.sobre.duvidas, i, 1) }), () => mudarSobre({ duvidas: p.sobre.duvidas.filter((_, j) => j !== i) }))}
              </div>
            ))}
          </div>
          <button type="button" onClick={() => mudarSobre({ duvidas: [...p.sobre.duvidas, { p: "", r: "" }] })} className="mt-2 rounded-full border px-3 py-1.5 text-sm">➕ Dúvida</button>
        </div>
        <Interruptor rotulo="🛍️ Mostrar produtos em destaque no fim" ajuda="Até 4 produtos marcados como destaque aparecem como “Feitos aqui”." ligado={p.sobre.mostrarProdutos} aoMudar={(v) => mudarSobre({ mostrarProdutos: v })} />
        <div className="flex flex-wrap gap-2">{ver("sobre")}</div>
      </Bloco>

      <Bloco titulo="⏳ Prazos, taxas e entrega">
        <p className="text-xs opacity-60">Aparece no carrinho (antes de enviar o pedido), na mensagem do WhatsApp e nas perguntas frequentes. Escreva do jeito que você explicaria para o cliente.</p>
        {([["producao", "⏳ Prazo de produção", "Ex.: 3 a 7 dias úteis depois da confirmação"], ["entrega", "🚚 Prazos de entrega", "Ex.: entrega na cidade no mesmo dia; Correios 3 a 10 dias úteis"], ["frete", "📦 Condições de frete", "Ex.: calculado pelo CEP; grátis acima de R$ 150 na cidade"], ["retirada", "🏠 Retirada", "Ex.: sem custo, no bairro X, com horário combinado"], ["pagamento", "💳 Pagamento", "Ex.: Pix com 5% de desconto, cartão em até 3x; 50% de sinal"]] as const).map(([k, rot, ph]) => (
          <label key={k} className="block text-sm font-semibold">{rot}
            <textarea rows={2} className={`${inp} mt-1`} value={p.politicas[k]} onChange={(e) => mudarPol({ [k]: e.target.value })} placeholder={ph} />
          </label>
        ))}
        <div className="rounded-2xl border bg-amber-50 p-3">
          <Interruptor rotulo="⚡ Pedido urgente com taxa" ajuda="O cliente marca “É urgente” no carrinho e a taxa entra no total (com o aviso de que depende da disponibilidade)." ligado={p.politicas.urgencia.ativo} aoMudar={(v) => mudarUrg({ ativo: v })} />
          {p.politicas.urgencia.ativo && (
            <div className="mt-2 space-y-2">
              <div className="flex flex-wrap items-end gap-2 text-sm">
                <label className="font-semibold">Cobrar
                  <select className={`${inp} mt-1`} value={p.politicas.urgencia.tipo} onChange={(e) => mudarUrg({ tipo: e.target.value as "pct" | "valor" })}>
                    <option value="pct">% do pedido</option><option value="valor">valor fixo (R$)</option>
                  </select>
                </label>
                <label className="w-28 font-semibold">{p.politicas.urgencia.tipo === "pct" ? "Porcentagem" : "Valor (R$)"}
                  <input type="number" min={0} step="0.5" className={`${inp} mt-1`} value={p.politicas.urgencia.valor} onChange={(e) => mudarUrg({ valor: Number(e.target.value) || 0 })} />
                </label>
                {p.politicas.urgencia.tipo === "pct" && (
                  <label className="w-28 font-semibold">Mínimo (R$)
                    <input type="number" min={0} step="0.5" className={`${inp} mt-1`} value={p.politicas.urgencia.minimo} onChange={(e) => mudarUrg({ minimo: Number(e.target.value) || 0 })} />
                  </label>
                )}
              </div>
              <label className="block text-sm font-semibold">Como explicar a urgência
                <textarea rows={3} className={`${inp} mt-1`} value={p.politicas.urgencia.texto} onChange={(e) => mudarUrg({ texto: e.target.value })} />
              </label>
              <p className="text-xs opacity-70">O cliente vê: “Taxa de urgência: {textoTaxaUrgencia(p.politicas.urgencia) || "—"}”, junto com o texto acima.</p>
            </div>
          )}
        </div>
        <button type="button" onClick={() => { if (confirm("Voltar prazos, taxas e entrega para o texto padrão?")) mudar({ politicas: POLITICAS_PADRAO }); }} className="rounded-full border px-3 py-1 text-xs">↺ Texto padrão</button>
      </Bloco>

      <Bloco titulo="❓ Perguntas frequentes">
        <p className="text-xs opacity-60">A página “Prazos, frete e dúvidas”. As perguntas de prazo, urgência, entrega, frete, retirada e pagamento já saem sozinhas dos textos acima, então aqui ficam as outras.</p>
        <Interruptor rotulo="Página ligada" ajuda="Aparece no menu, no rodapé e no carrinho." ligado={p.faq.ativo} aoMudar={(v) => mudar({ faq: { ...p.faq, ativo: v } })} />
        <label className="block text-sm font-semibold">Título<input className={`${inp} mt-1`} value={p.faq.titulo} onChange={(e) => mudar({ faq: { ...p.faq, titulo: e.target.value } })} /></label>
        <datalist id="grupos-faq">{grupos.map((g) => <option key={g} value={g} />)}</datalist>
        <div className="space-y-2">
          {p.faq.duvidas.map((d, i) => (
            <div key={i} className="flex gap-2 rounded-2xl border bg-stone-50 p-2">
              <div className="min-w-0 flex-1 space-y-1.5">
                <input className={`${inp} text-xs`} list="grupos-faq" value={d.grupo} onChange={(e) => mudarFaq(p.faq.duvidas.map((y, j) => (j === i ? { ...y, grupo: e.target.value } : y)))} placeholder="Assunto (ex.: 🎨 Personalização)" />
                <input className={`${inp} font-semibold`} value={d.p} onChange={(e) => mudarFaq(p.faq.duvidas.map((y, j) => (j === i ? { ...y, p: e.target.value } : y)))} placeholder="Pergunta" />
                <textarea rows={2} className={inp} value={d.r} onChange={(e) => mudarFaq(p.faq.duvidas.map((y, j) => (j === i ? { ...y, r: e.target.value } : y)))} placeholder="Resposta" />
              </div>
              {botoesLinha(() => mudarFaq(mover(p.faq.duvidas, i, -1)), () => mudarFaq(mover(p.faq.duvidas, i, 1)), () => mudarFaq(p.faq.duvidas.filter((_, j) => j !== i)))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => mudarFaq([...p.faq.duvidas, { grupo: grupos[0] ?? "", p: "", r: "" }])} className="rounded-full border px-3 py-1.5 text-sm">➕ Pergunta</button>
          <button type="button" onClick={() => { if (confirm("Voltar as perguntas para o texto padrão?")) mudarFaq(FAQ_PADRAO); }} className="rounded-full border px-3 py-1 text-xs">↺ Texto padrão</button>
          {ver("duvidas")}
        </div>
      </Bloco>

      {simples("presentePara", "🎁 Presente para quem?", "presente-para", "Página com as ideias de presente por pessoa (mãe, pai, gamer...).")}
      {simples("orcamento", "📸 Orçamento por foto ou arquivo 3D", "orcamento", "O cliente manda foto/print ou arquivo STL e vira um orçamento no painel.")}
      {simples("indique", "🤝 Indique e ganhe", "indique", "Os descontos e o cashback da indicação ficam em ⚙️ Configurações.",
        <a href={`/admin/${slug}`} className="rounded-full border px-3 py-1.5 text-sm">⚙️ Porcentagens (em Configurações)</a>)}

      <Bloco titulo="🔗 Links da bio (Instagram)">
        <p className="text-xs opacity-60">A página tipo “Linktree” para pôr na bio. Copie o link e cole no Instagram.</p>
        <label className="block text-sm font-semibold">Recado em destaque (opcional)<input className={`${inp} mt-1`} value={p.links.texto} onChange={(e) => mudar({ links: { ...p.links, texto: e.target.value } })} placeholder="Ex.: 🎄 Encomendas de Natal até 15/12!" /></label>
        <div>
          <p className="text-sm font-semibold">Links extras (aparecem logo no topo)</p>
          <div className="mt-1 space-y-1.5">
            {p.links.extras.map((x, i) => (
              <div key={i} className="flex gap-1.5">
                <input className={inp} value={x.rotulo} onChange={(e) => mudar({ links: { ...p.links, extras: p.links.extras.map((y, j) => (j === i ? { ...y, rotulo: e.target.value } : y)) } })} placeholder="Texto do botão (ex.: 🎄 Catálogo de Natal)" />
                <input className={inp} value={x.url} onChange={(e) => mudar({ links: { ...p.links, extras: p.links.extras.map((y, j) => (j === i ? { ...y, url: e.target.value } : y)) } })} placeholder={`Link (ex.: /${slug}/colecao/natal ou https://...)`} />
                <button type="button" onClick={() => mudar({ links: { ...p.links, extras: p.links.extras.filter((_, j) => j !== i) } })} className="px-2 text-red-600" aria-label="Remover">🗑️</button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => mudar({ links: { ...p.links, extras: [...p.links.extras, { rotulo: "", url: "" }] } })} className="mt-2 rounded-full border px-3 py-1.5 text-sm">➕ Link</button>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          {([["mostrarPresentes", "💝 Presente para quem?"], ["mostrarOrcamento", "📸 Orçamento"], ["mostrarIndique", "🤝 Indique e ganhe"]] as const).map(([k, r]) => (
            <label key={k} className="flex items-center gap-1.5"><input type="checkbox" checked={p.links[k]} onChange={(e) => mudar({ links: { ...p.links, [k]: e.target.checked } })} /> {r}</label>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {ver("links")}
          <button type="button" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/${slug}/links`).catch(() => {}); setMsg({ tipo: "ok", texto: "🔗 Link da bio copiado!" }); }} className="rounded-full border px-3 py-1.5 text-sm">🔗 Copiar link da bio</button>
        </div>
      </Bloco>

      <BarraSalvar mensagem={msg} salvando={salvando} aoSalvar={salvar} cor={cor} />
    </>
  );
}
