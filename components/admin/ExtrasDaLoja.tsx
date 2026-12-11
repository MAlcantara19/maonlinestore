"use client";
// =====================================================================
// PEDAÇOS DAS CONFIGURAÇÕES QUE SALVAM SOZINHOS (atualização 32)
//   ⏳ Contagem regressiva  ("Pedidos de Natal até 15/12")
//   🔎 Sinônimos da busca + ⚠️ aviso de estoque baixo
// =====================================================================
import { useEffect, useState } from "react";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { Bloco } from "@/components/admin/Campos";

const input = "mt-1 w-full rounded-lg border bg-white px-3 py-2 font-normal";

function useCampos<T extends Record<string, unknown>>(lojaId: string, colunas: string) {
  const [dados, setDados] = useState<T | null>(null);
  const [faltaSql, setFaltaSql] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    supabaseNavegador().from("lojas").select(colunas).eq("id", lojaId).maybeSingle()
      .then(({ data, error }: { data: T | null; error: unknown }) => (error ? setFaltaSql(true) : setDados(data)));
  }, [lojaId, colunas]);
  async function salvar(campos: Partial<T>) {
    const { error } = await supabaseNavegador().from("lojas").update(campos).eq("id", lojaId);
    setMsg(error ? `😕 ${error.message}` : "✓ Salvo!");
  }
  return { dados, setDados: (d: T) => { setDados(d); setMsg(""); }, faltaSql, msg, salvar };
}

// "2026-12-15T23:59" (campo de data e hora) <-> data do banco
const paraCampo = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export function EditorContagem({ lojaId, cor }: { lojaId: string; cor: string }) {
  const { dados, setDados, faltaSql, msg, salvar } = useCampos<{ contagem_ate: string | null; contagem_texto: string | null }>(lojaId, "contagem_ate, contagem_texto");
  if (faltaSql) return <Bloco titulo="⏳ Contagem regressiva"><p className="text-sm opacity-70">Rode a atualização 32 no Supabase para usar esta parte.</p></Bloco>;
  if (!dados) return null;
  return (
    <Bloco titulo="⏳ Contagem regressiva (ex.: “Pedidos de Natal até 15/12”)">
      <p className="text-xs opacity-60">Aparece no topo da loja com o relógio correndo e vira selo no catálogo. Some sozinha quando a data passa.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Texto
          <input className={input} value={dados.contagem_texto ?? ""} placeholder="🎄 Pedidos de Natal até" maxLength={40} onChange={(e) => setDados({ ...dados, contagem_texto: e.target.value })} />
        </label>
        <label className="block text-sm font-semibold">Termina em
          <input type="datetime-local" className={input} value={paraCampo(dados.contagem_ate)} onChange={(e) => setDados({ ...dados, contagem_ate: e.target.value ? new Date(e.target.value).toISOString() : null })} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => salvar({ contagem_ate: dados.contagem_ate, contagem_texto: dados.contagem_texto?.trim() || null })} className="rounded-xl px-4 py-2 font-semibold text-white" style={{ background: cor }}>Salvar contagem</button>
        <button type="button" onClick={() => { const ano = new Date().getFullYear(); setDados({ contagem_texto: "🎄 Pedidos de Natal até", contagem_ate: new Date(`${ano}-12-15T23:59:00-03:00`).toISOString() }); }} className="rounded-xl border px-3 py-2 text-sm">🎄 Natal (15/12)</button>
        {dados.contagem_ate && <button type="button" onClick={() => { setDados({ contagem_ate: null, contagem_texto: null }); salvar({ contagem_ate: null, contagem_texto: null }); }} className="rounded-xl border px-3 py-2 text-sm text-red-600">Desligar</button>}
        {msg && <span className="text-sm">{msg}</span>}
      </div>
    </Bloco>
  );
}

export function EditorSinonimosAvisos({ lojaId, cor }: { lojaId: string; cor: string }) {
  const { dados, setDados, faltaSql, msg, salvar } = useCampos<{ sinonimos: string | null; estoque_alerta: number }>(lojaId, "sinonimos, estoque_alerta");
  if (faltaSql || !dados) return null;
  return (
    <Bloco titulo="🔎 Busca da loja e ⚠️ avisos de estoque">
      <label className="block text-sm font-semibold">Sinônimos da busca (um grupo por linha)
        <textarea rows={4} className={input} value={dados.sinonimos ?? ""} onChange={(e) => setDados({ ...dados, sinonimos: e.target.value })}
          placeholder={"caneca = xícara, copo\nchaveiro = chaveirinho, pingente\nmini = miniatura, pequeno"} />
      </label>
      <p className="text-xs opacity-60">Quem buscar qualquer palavra da linha acha os produtos com as outras. Erros de digitação e acentos o site já entende sozinho.</p>
      <label className="block text-sm font-semibold">⚠️ Avisar (push) quando o estoque de um produto chegar a
        <input className={input} inputMode="numeric" value={dados.estoque_alerta ?? 2} onChange={(e) => setDados({ ...dados, estoque_alerta: Number(e.target.value.replace(/\D/g, "")) || 0 })} />
      </label>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => salvar({ sinonimos: dados.sinonimos?.trim() || null, estoque_alerta: dados.estoque_alerta })} className="rounded-xl px-4 py-2 font-semibold text-white" style={{ background: cor }}>Salvar</button>
        {msg && <span className="text-sm">{msg}</span>}
      </div>
    </Bloco>
  );
}

// =====================================================================
// 💰 CASHBACK, 🤝 INDICAÇÃO, 🚚 FRETE GRÁTIS (atualização 36)
// =====================================================================
type Ganhos = { cashback_pct: number; cashback_avaliacao_pct: number; cashback_indicacao_pct: number; indicado_pct: number | null; frete_gratis_acima: number | null };
export function EditorGanhos({ lojaId, slug, cor }: { lojaId: string; slug: string; cor: string }) {
  const { dados, setDados, faltaSql, msg, salvar } = useCampos<Ganhos>(lojaId, "cashback_pct, cashback_avaliacao_pct, cashback_indicacao_pct, indicado_pct, frete_gratis_acima");
  if (faltaSql) return <Bloco titulo="💰 Cashback, indicação e frete grátis"><p className="text-sm opacity-70">Rode a atualização 36 no Supabase para usar esta parte.</p></Bloco>;
  if (!dados) return null;
  const num = (v: string) => Number(v.replace(",", ".").replace(/[^\d.]/g, "")) || 0;
  const campo = (rotulo: string, chave: keyof Ganhos, dica: string) => (
    <label className="block text-sm font-semibold">{rotulo}
      <input className={input} inputMode="decimal" value={dados[chave] ? String(dados[chave]).replace(".", ",") : ""} placeholder={dica}
        onChange={(e) => setDados({ ...dados, [chave]: e.target.value === "" ? (chave === "indicado_pct" || chave === "frete_gratis_acima" ? null : 0) : num(e.target.value) })} />
    </label>
  );
  return (
    <Bloco titulo="💰 Cashback, 🤝 indicação e 🚚 frete grátis">
      <p className="text-xs opacity-60">Cashback = dinheiro de volta que fica guardado no WhatsApp do cliente e aparece na sacola para usar (ou guardar). Ele é creditado quando o pedido vira <b>Entregue</b>. Deixe 0/vazio para desligar.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {campo("💰 Cashback em toda compra (%)", "cashback_pct", "Ex.: 5")}
        {campo("📸 Cashback por avaliar com foto (%)", "cashback_avaliacao_pct", "Ex.: 5")}
        {campo("🤝 Quem indica ganha de cashback (%)", "cashback_indicacao_pct", "Ex.: 10")}
        {campo("🎁 Amigo indicado ganha na 1ª compra (% de desconto)", "indicado_pct", "Ex.: 10")}
        {campo("🚚 Frete grátis em compras acima de (R$)", "frete_gratis_acima", "Ex.: 150")}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => salvar({ ...dados, indicado_pct: dados.indicado_pct ? Math.round(dados.indicado_pct) : null })} className="rounded-xl px-4 py-2 font-semibold text-white" style={{ background: cor }}>Salvar</button>
        <a href={`/${slug}/indique`} target="_blank" className="rounded-xl border px-3 py-2 text-sm">🤝 Ver página “Indique e ganhe”</a>
        {msg && <span className="text-sm">{msg}</span>}
      </div>
    </Bloco>
  );
}

// =====================================================================
// 🎟️ CLUBE / ASSINATURA (atualização 36)
// =====================================================================
type ClubeCfg = { ativo: boolean; nome: string; preco: number; descricao: string; beneficios: string[]; colecaoId?: string | null };
export function EditorClube({ lojaId, slug, cor }: { lojaId: string; slug: string; cor: string }) {
  const { dados, setDados, faltaSql, msg, salvar } = useCampos<{ clube: ClubeCfg | null }>(lojaId, "clube");
  const [colecoes, setColecoes] = useState<{ id: string; nome: string }[]>([]);
  useEffect(() => {
    supabaseNavegador().from("colecoes").select("id, nome").eq("loja_id", lojaId).order("nome").then(({ data }: { data: { id: string; nome: string }[] | null }) => setColecoes(data ?? []));
  }, [lojaId]);
  if (faltaSql || !dados) return null;
  const c: ClubeCfg = { ativo: false, nome: "Clube Vitra", preco: 29.9, descricao: "Todo mês você escolhe 1 lançamento do mês e recebe em casa (ou retira), com preço de assinante.",
    beneficios: ["1 peça dos lançamentos do mês à sua escolha", "10% de desconto em qualquer compra da loja", "Acesso antes de todo mundo às novidades", "Cancele quando quiser, sem multa"], ...(dados.clube ?? {}) };
  const mudar = (v: Partial<ClubeCfg>) => setDados({ clube: { ...c, ...v } });
  return (
    <Bloco titulo="🎟️ Clube de assinatura mensal">
      <p className="text-xs opacity-60">Página <b>/{slug}/clube</b>: o assinante escolhe 1 peça entre os lançamentos do mês (produtos cadastrados nos últimos 35 dias, ou a coleção que você escolher). A adesão e o pagamento são combinados no WhatsApp. Desligado = aparece “lista de espera”.</p>
      <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={c.ativo} onChange={(e) => mudar({ ativo: e.target.checked })} /> Clube aberto para assinaturas</label>
      <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
        <label className="block text-sm font-semibold">Nome<input className={input} value={c.nome} onChange={(e) => mudar({ nome: e.target.value })} /></label>
        <label className="block text-sm font-semibold">Preço/mês (R$)<input className={input} inputMode="decimal" value={String(c.preco).replace(".", ",")} onChange={(e) => mudar({ preco: Number(e.target.value.replace(",", ".")) || 0 })} /></label>
      </div>
      <label className="block text-sm font-semibold">Descrição<textarea rows={2} className={input} value={c.descricao} onChange={(e) => mudar({ descricao: e.target.value })} /></label>
      <label className="block text-sm font-semibold">Benefícios (um por linha)<textarea rows={4} className={input} value={c.beneficios.join("\n")} onChange={(e) => mudar({ beneficios: e.target.value.split("\n") })} /></label>
      <label className="block text-sm font-semibold">Peças do mês vêm de
        <select className={input} value={c.colecaoId ?? ""} onChange={(e) => mudar({ colecaoId: e.target.value || null })}>
          <option value="">🆕 Produtos novos (últimos 35 dias)</option>
          {colecoes.map((x) => <option key={x.id} value={x.id}>Coleção: {x.nome}</option>)}
        </select>
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => salvar({ clube: { ...c, beneficios: c.beneficios.map((b) => b.trim()).filter(Boolean) } })} className="rounded-xl px-4 py-2 font-semibold text-white" style={{ background: cor }}>Salvar clube</button>
        <a href={`/${slug}/clube`} target="_blank" className="rounded-xl border px-3 py-2 text-sm">🎟️ Ver página do clube</a>
        {msg && <span className="text-sm">{msg}</span>}
      </div>
    </Bloco>
  );
}
