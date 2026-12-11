"use client";
// =====================================================================
// PAINEL — PEDIDOS (endereço: /admin/vitraforma/pedidos)
// Todo pedido/orçamento enviado pelo site aparece aqui, com o código.
// Mude o andamento (Recebido → Em produção → Pronto → Entregue) e deixe
// um recado: o cliente vê tudo em /pedido/<código>.
// "Copiar aviso" copia uma mensagem pronta para colar na conversa.
// =====================================================================
import FotosProducao from "@/components/admin/FotosProducao";
import { Agenda, Producao, Quadro } from "@/components/admin/VisoesPedidos";
import NovoPedidoManual from "@/components/admin/NovoPedidoManual";
import PagamentoPedido from "@/components/admin/PagamentoPedido";
import { CANAIS, rotuloDe } from "@/lib/pagamento";
import { ETAPAS_PEDIDO, mensagemDeAndamento } from "@/lib/statusPedido";
import { avisarMudancaDoPedido } from "@/lib/avisos";
import { imprimirCartao, mensagemDoCartao, textoDoCupom, type CupomImpresso } from "@/lib/imprimirCartao";
import { imprimirCuidados, temClicker } from "@/lib/cartaoCuidados";
import { linkWhatsApp } from "@/lib/whatsapp";
import { useParams } from "next/navigation";
import Botao3mf from "@/components/Botao3mf";
import { useCallback, useEffect, useState } from "react";
import AreaAdmin from "@/components/admin/AreaAdmin";
import AbasLoja from "@/components/admin/AbasLoja";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { lojaPeloSlug, type LojaResumo } from "@/lib/admin";
import { formatarPreco, telefoneBonito } from "@/lib/formato";

type Item = { nome: string; opcao?: string | null; quantidade: number; tamanho: string | null; cor: string | null; preco: number | null; observacao: string; foto?: string | null; produto_id?: string | null; personalizacao?: string | null; clicker?: unknown };
type Pedido = {
  id: string; codigo: string; tipo: "pedido" | "orcamento"; cliente_nome: string | null; itens: Item[]; total: number | null;
  desconto: number | null; cupom: string | null; data_desejada: string | null; urgente: boolean; status: string; nota_loja: string | null; criado_em: string; estoque_baixado?: boolean;
  entrega?: string | null; frete?: number | null; cliente_whatsapp?: string | null; teste?: boolean; previsao_entrega?: string | null;
  fotos_producao?: string[]; avaliado?: boolean; avaliacao_pedida_em?: string | null; atualizado_em?: string | null;
  cashback_usado?: number | null;
  canal?: string | null; pagamento_status?: string | null; valor_pago?: number | null; pagamento_forma?: string | null; restante_quando?: string | null; pagamento_obs?: string | null;
};

// 🔎 Confere se o total e o desconto do pedido batem com os itens e o cupom.
// O valor é calculado no celular do cliente; aqui a loja vê na hora se algo não fecha
// (desconto inventado, cupom que não existe, cashback que não foi confirmado...).
type CupomConf = { codigo: string; tipo: string; valor: number; minimo: number | null };
function conferirPedido(p: Pedido, cupons: Map<string, CupomConf>, pctPrimeira: number): string[] {
  if (p.tipo !== "pedido" || p.teste) return [];
  const avisos: string[] = [];
  const itens = Array.isArray(p.itens) ? p.itens : [];
  const temSemPreco = itens.some((i) => i.preco == null);
  const soma = itens.reduce((s, i) => s + (Number(i.preco) || 0) * (Number(i.quantidade) || 0), 0);
  const desconto = Number(p.desconto ?? 0);
  const cashback = Number(p.cashback_usado ?? 0);
  if (!temSemPreco && p.total != null) {
    const esperado = soma - desconto - cashback + Number(p.frete ?? 0);
    const dif = esperado - Number(p.total);
    if (dif > 0.05) avisos.push(`O total está ${formatarPreco(dif)} MENOR do que os itens somam (${formatarPreco(esperado)}). Pode ser cashback que não foi confirmado ou desconto que não vale.`);
    else if (dif < -0.05) avisos.push(`O total está ${formatarPreco(-dif)} maior do que os itens somam (${formatarPreco(esperado)}).`);
  }
  if (desconto > 0.05) {
    if (!p.cupom) avisos.push(`Tem desconto de ${formatarPreco(desconto)} sem cupom.`);
    else {
      const cod = p.cupom.toUpperCase();
      let maximo: number | null = null;
      if (cod === "PRIMEIRA-COMPRA") maximo = (soma * pctPrimeira) / 100;
      else {
        const c = cupons.get(cod);
        if (!c) avisos.push(`O cupom ${p.cupom} não existe nesta loja.`);
        else maximo = c.tipo === "porcentagem" ? (soma * Number(c.valor)) / 100 : Number(c.valor);
      }
      if (maximo != null && desconto > maximo + 0.05) avisos.push(`Desconto de ${formatarPreco(desconto)} é maior do que o cupom ${p.cupom} permite (${formatarPreco(maximo)}).`);
    }
  }
  return avisos;
}

// As etapas ficam em lib/statusPedido.ts (as mesmas do acompanhamento do cliente)
const STATUS = ETAPAS_PEDIDO.map((e) => ({ valor: e.valor, rotulo: `${e.icone} ${e.rotulo}`, cor: e.cor }));

export default function PainelPedidos() {
  return <AreaAdmin>{() => <Lista />}</AreaAdmin>;
}

function Lista() {
  const { slug } = useParams<{ slug: string }>();
  const [loja, setLoja] = useState<LojaResumo | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null);
  const [filtro, setFiltro] = useState("abertos");
  const [visao, setVisao] = useState<"lista" | "quadro" | "agenda" | "producao">("lista");
  const [aviso, setAviso] = useState("");
  // Abrir o WhatsApp do cliente sozinho ao mudar a etapa (lembrado neste aparelho)
  const [avisarAuto, setAvisarAuto] = useState(true);
  useEffect(() => { try { setAvisarAuto(localStorage.getItem("avisar-cliente-auto") !== "nao"); } catch {} }, []);
  // Veio pelo link de um pedido (?codigo=ABC123)? Mostra todos e destaca ele
  const [destaque, setDestaque] = useState<string | null>(null);
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("codigo");
    if (c) { setDestaque(c.toUpperCase()); setFiltro("todos"); }
  }, []);
  useEffect(() => {
    if (destaque && pedidos) document.getElementById(`pedido-${destaque}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [destaque, pedidos]);

  const carregar = useCallback(async (l: LojaResumo) => {
    const { data } = await supabaseNavegador().from("pedidos").select("*").eq("loja_id", l.id).order("criado_em", { ascending: false }).limit(300);
    setPedidos((data ?? []) as Pedido[]);
  }, []);
  useEffect(() => { lojaPeloSlug(slug).then((l) => { setLoja(l); if (l) carregar(l); }); }, [slug, carregar]);
  // 🎟️ Cupom que sai impresso junto com o cartão (lembrado neste aparelho)
  const [cupons, setCupons] = useState<CupomImpresso[]>([]);
  const [cupomCartao, setCupomCartao] = useState("");
  useEffect(() => { try { setCupomCartao(localStorage.getItem(`cupom-cartao:${slug}`) ?? ""); } catch {} }, [slug]);
  useEffect(() => {
    if (!loja) return;
    supabaseNavegador().from("cupons").select("codigo, tipo, valor, minimo, validade").eq("loja_id", loja.id).eq("ativo", true).order("criado_em", { ascending: false })
      .then(({ data }: { data: CupomImpresso[] | null }) => setCupons((data ?? []).filter((c) => !c.validade || c.validade >= new Date().toISOString().slice(0, 10))));
  }, [loja]);
  // 🔎 Para conferir os pedidos: todos os cupons (até os desligados) e o % de primeira compra
  const [cuponsConf, setCuponsConf] = useState<Map<string, CupomConf>>(new Map());
  const [pctPrimeira, setPctPrimeira] = useState(0);
  useEffect(() => {
    if (!loja) return;
    const sb = supabaseNavegador();
    sb.from("cupons").select("codigo, tipo, valor, minimo").eq("loja_id", loja.id)
      .then(({ data }: { data: CupomConf[] | null }) => setCuponsConf(new Map((data ?? []).map((c) => [c.codigo.toUpperCase(), c]))));
    sb.from("lojas").select("*").eq("id", loja.id).maybeSingle()
      .then(({ data }: { data: { boas_vindas_pct?: number | null; indicado_pct?: number | null } | null }) =>
        setPctPrimeira(Math.max(Number(data?.boas_vindas_pct ?? 0), Number(data?.indicado_pct ?? 0))));
  }, [loja]);
  const cupomEscolhido = cupons.find((c) => c.codigo === cupomCartao) ?? null;

  if (!loja) return <p className="opacity-60">Carregando...</p>;
  const cor = loja.cor ?? "#333";
  const avisar = (t: string) => { setAviso(t); setTimeout(() => setAviso(""), 2500); };

  // Abre o WhatsApp do cliente com a mensagem da etapa pronta (é só tocar em enviar)
  function avisarNoWhatsApp(p: Pedido, status = p.status) {
    if (!p.cliente_whatsapp) return false;
    const numero = p.cliente_whatsapp.length <= 11 ? `55${p.cliente_whatsapp}` : p.cliente_whatsapp;
    window.open(linkWhatsApp(numero, mensagemDeAndamento({ ...p, status }, window.location.origin, loja?.nome)), "_blank");
    return true;
  }

  async function mudarEtapa(p: Pedido, status: string) {
    // Abre o WhatsApp ANTES de salvar (o navegador só deixa abrir na hora do clique)
    const avisou = avisarAuto && avisarNoWhatsApp(p, status);
    await atualizar(p, { status });
    if (!avisou && !p.cliente_whatsapp) avisar("✓ Atualizado! (O cliente não deixou o WhatsApp: use 📋 Copiar aviso.)");
  }

  async function atualizar(p: Pedido, campos: Partial<Pedido>) {
    const { error } = await supabaseNavegador().from("pedidos").update({ ...campos, atualizado_em: new Date().toISOString() }).eq("id", p.id);
    if (error) return avisar(`Erro: ${error.message}`);
    if (campos.status && campos.status !== p.status) avisarMudancaDoPedido(p.id); // 🔔 push para o cliente + estoque/meta
    setPedidos((lista) => (lista ?? []).map((x) => (x.id === p.id ? { ...x, ...campos } : x)));
    avisar("✓ Atualizado! O cliente já vê no acompanhamento.");
  }

  // Pedidos de teste: marcar (sai das estatísticas) e apagar
  async function apagar(p: Pedido) {
    if (!loja || !confirm(`Apagar o pedido #${p.codigo}? Não dá para desfazer.${p.estoque_baixado ? " (O estoque que ele tirou NÃO volta sozinho.)" : ""}`)) return;
    const { error } = await supabaseNavegador().from("pedidos").delete().eq("id", p.id);
    if (error) return avisar(`Erro: ${error.message}`);
    setPedidos((l) => (l ?? []).filter((x) => x.id !== p.id));
    avisar("🗑️ Pedido apagado.");
  }
  async function apagarTestes() {
    const testes = (pedidos ?? []).filter((p) => p.teste);
    if (!loja || !testes.length || !confirm(`Apagar os ${testes.length} pedidos marcados como TESTE?`)) return;
    await supabaseNavegador().from("pedidos").delete().in("id", testes.map((p) => p.id));
    carregar(loja);
    avisar("🧹 Pedidos de teste apagados.");
  }

  // 📄 Duplicar: cria um pedido igual (para quem repete encomenda)
  async function duplicar(p: Pedido) {
    if (!loja || !confirm(`Criar um pedido novo igual ao #${p.codigo}?`)) return;
    const codigo = Math.random().toString(36).slice(2, 8).toUpperCase();
    const { error } = await supabaseNavegador().from("pedidos").insert({
      codigo, loja_id: loja.id, tipo: "pedido", status: "recebido", canal: p.canal ?? "whatsapp", cliente_nome: p.cliente_nome, cliente_whatsapp: p.cliente_whatsapp,
      itens: p.itens, total: p.total, desconto: null, cupom: null, urgente: false, entrega: p.entrega, frete: p.frete,
    });
    if (error) return avisar(`Erro: ${error.message}`);
    await carregar(loja);
    setFiltro("todos"); setDestaque(codigo);
    avisar(`✓ Pedido #${codigo} criado!`);
  }

  async function copiarAviso(p: Pedido) {
    const texto = mensagemDeAndamento(p, window.location.origin, loja?.nome);
    await navigator.clipboard.writeText(texto);
    avisar("✓ Mensagem copiada! Cole na conversa do WhatsApp.");
  }

  const lista = (pedidos ?? []).filter((p) =>
    filtro === "todos" ? true
      : filtro === "abertos" ? !["entregue", "cancelado"].includes(p.status)
      : filtro === "receber" ? p.tipo === "pedido" && p.status !== "cancelado" && p.pagamento_status !== "pago"
      : p.status === filtro);
  // 👤 Histórico do cliente: quantos pedidos já fez e quanto já comprou (pelo WhatsApp ou nome)
  const chaveCliente = (p: Pedido) => (p.cliente_whatsapp ? `w${p.cliente_whatsapp.slice(-9)}` : p.cliente_nome ? `n${p.cliente_nome.trim().toLowerCase()}` : null);
  const historicoCliente = (p: Pedido) => {
    const k = chaveCliente(p);
    if (!k) return null;
    const dele = (pedidos ?? []).filter((x) => x.tipo === "pedido" && !x.teste && x.status !== "cancelado" && chaveCliente(x) === k);
    const antes = dele.filter((x) => x.criado_em < p.criado_em);
    return { ordem: antes.length + 1, total: dele.reduce((s, x) => s + Number(x.valor_pago || x.total || 0), 0), pedidos: dele.length };
  };
  const aReceber = (pedidos ?? []).filter((p) => p.pagamento_status === "sinal" && p.status !== "cancelado")
    .reduce((s, p) => s + Math.max(0, Number(p.total ?? 0) - Number(p.valor_pago ?? 0)), 0);

  return (
    <>
      <AbasLoja slug={slug} nome={loja.nome} cor={cor} />
      <p className="mb-3 rounded-xl bg-sky-50 p-3 text-xs text-sky-900">
        📦 Produtos com estoque controlado: o estoque <b>baixa sozinho</b> quando o pedido é &quot;Aceito&quot; (ou passa para as etapas seguintes),
        e <b>volta</b> se você cancelar.
      </p>
      {(() => {
        const pedir = (pedidos ?? []).filter((p) => p.status === "entregue" && !p.avaliado && !p.avaliacao_pedida_em && p.cliente_whatsapp && !p.teste
          && Date.now() - new Date(p.atualizado_em ?? p.criado_em).getTime() > 7 * 86400000);
        if (!pedir.length) return null;
        return (
          <div className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            <b>⭐ Peça avaliação:</b> {pedir.length === 1 ? "1 pedido foi entregue" : `${pedir.length} pedidos foram entregues`} há mais de 7 dias e ainda não {pedir.length === 1 ? "foi avaliado" : "foram avaliados"}.
            <div className="mt-2 flex flex-wrap gap-2">
              {pedir.slice(0, 6).map((p) => (
                <button key={p.id} type="button" className="rounded-full bg-amber-400 px-3 py-1 font-semibold text-stone-900"
                  onClick={async () => {
                    const numero = p.cliente_whatsapp!.length <= 11 ? `55${p.cliente_whatsapp}` : p.cliente_whatsapp!;
                    window.open(linkWhatsApp(numero, `Oi${p.cliente_nome ? `, ${p.cliente_nome.split(" ")[0]}` : ""}! 😊 Tudo certo com a sua peça da ${loja.nome}?\nSe puder, deixa uma avaliação rapidinha (leva 10 segundos) — ajuda demais a gente! ⭐\n🔗 ${window.location.origin}/pedido/${p.codigo}`), "_blank");
                    await atualizar(p, { avaliacao_pedida_em: new Date().toISOString() });
                  }}>⭐ #{p.codigo}{p.cliente_nome ? ` · ${p.cliente_nome.split(" ")[0]}` : ""}</button>
              ))}
            </div>
          </div>
        );
      })()}
      <NovoPedidoManual lojaId={loja.id} cor={cor} aoCriar={() => { carregar(loja); avisar("✓ Pedido criado!"); }} />
      {aReceber > 0 && (
        <button type="button" onClick={() => setFiltro("receber")} className="mb-3 block w-full rounded-xl bg-amber-50 p-3 text-left text-sm text-amber-900">
          💵 Restante a receber de pedidos com sinal: <b>{formatarPreco(aReceber)}</b> — toque para ver
        </button>
      )}
      {(pedidos ?? []).some((p) => p.teste) && (
        <button type="button" onClick={apagarTestes} className="mb-3 rounded-full border border-red-300 px-4 py-2 text-sm text-red-700">
          🧹 Apagar todos os pedidos de teste ({(pedidos ?? []).filter((p) => p.teste).length})
        </button>
      )}
      <label className="mb-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={avisarAuto} onChange={(e) => { setAvisarAuto(e.target.checked); try { localStorage.setItem("avisar-cliente-auto", e.target.checked ? "sim" : "nao"); } catch {} }} />
        📲 Ao mudar a etapa, abrir o WhatsApp do cliente com o aviso pronto (é só tocar em enviar)
      </label>
      <label className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-pink-200 bg-pink-50 p-3 text-sm text-pink-900">
        🎟️ Cupom impresso junto com o cartão:
        <select value={cupomCartao} onChange={(e) => { setCupomCartao(e.target.value); try { localStorage.setItem(`cupom-cartao:${slug}`, e.target.value); } catch {} }}
          className="rounded-lg border bg-white px-2 py-1 text-stone-900">
          <option value="">Nenhum</option>
          {cupons.map((c) => <option key={c.codigo} value={c.codigo}>{c.codigo} — {textoDoCupom(c)}</option>)}
        </select>
        {cupons.length === 0 && <a href={`/admin/${slug}/cupons`} className="font-semibold underline">Criar um cupom (ex.: VOLTE10)</a>}
      </label>
      {aviso && <p className="fixed inset-x-0 top-4 z-50 mx-auto w-fit rounded-full bg-stone-900 px-4 py-2 text-sm text-white shadow-lg">{aviso}</p>}

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {[{ valor: "abertos", rotulo: "Em aberto" }, { valor: "receber", rotulo: "💵 A receber" }, ...STATUS, { valor: "todos", rotulo: "Todos" }].map((f) => (
          <button key={f.valor} type="button" onClick={() => setFiltro(f.valor)} className="shrink-0 rounded-full border px-3 py-1.5 text-sm"
            style={filtro === f.valor ? { background: cor, color: "white", borderColor: cor } : { background: "white" }}>{f.rotulo}</button>
        ))}
      </div>

      {/* Formas de ver: lista · quadro · agenda · produção */}
      <div className="mb-3 grid grid-cols-4 gap-1 rounded-xl bg-white p-1 text-sm shadow-sm">
        {([["lista", "📋 Lista"], ["quadro", "🗂️ Quadro"], ["agenda", "📅 Agenda"], ["producao", "🏭 Produção"]] as const).map(([v, r]) => (
          <button key={v} type="button" onClick={() => setVisao(v)} className="rounded-lg py-2 font-semibold" style={visao === v ? { background: cor, color: "white" } : {}}>{r}</button>
        ))}
      </div>
      {visao === "quadro" && pedidos && <Quadro pedidos={pedidos} cor={cor} mover={(p, s) => mudarEtapa(p as Pedido, s)} abrir={(c) => { setVisao("lista"); setFiltro("todos"); setDestaque(c); }} />}
      {visao === "agenda" && pedidos && <Agenda pedidos={pedidos} cor={cor} abrir={(c) => { setVisao("lista"); setFiltro("todos"); setDestaque(c); }} />}
      {visao === "producao" && pedidos && <Producao pedidos={pedidos} slug={slug} />}

      {visao === "lista" && (!pedidos ? <p className="opacity-60">Carregando pedidos...</p> : lista.length === 0 ? <p className="opacity-70">Nenhum pedido aqui. 📭</p> : (
        <div className="space-y-3">
          {lista.map((p) => {
            const st = STATUS.find((s) => s.valor === p.status);
            return (
              <article key={p.id} id={`pedido-${p.codigo}`} className="rounded-2xl bg-white p-4 shadow-sm"
                style={destaque === p.codigo ? { outline: `3px solid ${cor}`, outlineOffset: 2 } : {}}>
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-lg">#{p.codigo}</b>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs">{p.tipo === "orcamento" ? "💬 Dúvida" : "🛒 Pedido"}</span>
                  {p.urgente && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">⚡ Urgente</span>}
                  {p.teste && <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-bold text-purple-800">🧪 Teste</span>}
                  {p.data_desejada && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs">📅 {p.data_desejada.split("-").reverse().join("/")}</span>}
                  <span className="flex-1" />
                  <span className="text-xs opacity-60">{new Date(p.criado_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span>
                </div>
                {p.cliente_nome && <p className="text-sm">👤 {p.cliente_nome}{p.canal && p.canal !== "site" ? <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-xs">{rotuloDe(CANAIS, p.canal)}</span> : null}</p>}
                {p.cliente_whatsapp && <p className="text-sm">📲 {telefoneBonito(p.cliente_whatsapp)}</p>}
                {(() => {
                  const h = historicoCliente(p);
                  if (!h || h.pedidos < 2) return h && p.tipo === "pedido" ? <p className="text-xs opacity-60">🆕 Primeiro pedido deste cliente</p> : null;
                  return <p className="text-xs"><span className="rounded-full bg-green-100 px-2 py-0.5 font-semibold text-green-800">🔁 {h.ordem}º pedido</span> <span className="opacity-70">· {h.pedidos} pedidos · {formatarPreco(h.total)} no total</span></p>;
                })()}
                {/* Itens com foto */}
                <ul className="mt-2 space-y-1.5 text-sm">
                  {p.itens.map((i, n) => (
                    <li key={n} className="flex items-center gap-2">
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                        {i.foto ? <img src={i.foto} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center">📦</span>}
                      </span>
                      <span>{i.quantidade}x <b>{i.nome}</b> {[i.opcao, i.tamanho, i.cor, i.personalizacao && `✍️ "${i.personalizacao}"`].filter(Boolean).join(" · ")}{i.preco != null ? ` · ${formatarPreco(Number(i.preco))}` : ""}{i.observacao ? ` — ✏️ ${i.observacao}` : ""}
                        {i.clicker ? <Botao3mf slug={slug} escolha={i.clicker} /> : null}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-sm font-semibold">
                  Total: {formatarPreco(Number(p.total ?? 0))}{p.cupom ? ` (cupom ${p.cupom}: −${formatarPreco(Number(p.desconto ?? 0))})` : ""}
                  {Number(p.cashback_usado ?? 0) > 0 && <> · 💰 cashback −{formatarPreco(Number(p.cashback_usado))}</>}
                  {p.entrega && <> · 🚚 {p.entrega}{p.frete ? ` (${formatarPreco(Number(p.frete))})` : ""}</>}
                </p>
                {(() => {
                  const avisos = conferirPedido(p, cuponsConf, pctPrimeira);
                  return avisos.length > 0 && (
                    <div className="mt-1 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
                      <b>⚠️ Confira os valores antes de produzir</b>
                      {avisos.map((a) => <p key={a}>• {a}</p>)}
                    </div>
                  );
                })()}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select value={p.status} onChange={(e) => mudarEtapa(p, e.target.value)}
                    className="rounded-lg border px-3 py-2 text-sm font-semibold text-white" style={{ background: st?.cor }}>
                    {STATUS.map((s) => <option key={s.valor} value={s.valor} className="bg-white text-stone-900">{s.rotulo}</option>)}
                  </select>
                  {p.cliente_whatsapp && (
                    <button type="button" onClick={() => avisarNoWhatsApp(p)} className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white">📲 Avisar no WhatsApp</button>
                  )}
                  <button type="button" onClick={() => copiarAviso(p)} className="rounded-lg border px-3 py-2 text-sm">📋 Copiar aviso</button>
                  <a href={`/pedido/${p.codigo}`} target="_blank" className="rounded-lg border px-3 py-2 text-sm">👁️ Ver como o cliente</a>
                  <a href={`/admin/${slug}/pedidos/${p.id}?modo=producao`} className="rounded-lg border px-3 py-2 text-sm">🖨️ Imprimir</a>
                  <a href={`/admin/${slug}/pedidos/${p.id}?modo=recibo`} className="rounded-lg border px-3 py-2 text-sm">🧾 Recibo</a>
                  <a href={`/admin/${slug}/pedidos/${p.id}?modo=orcamento`} className="rounded-lg border px-3 py-2 text-sm">📝 Orçamento PDF</a>
                  <a href={`/admin/${slug}/pedidos/${p.id}?modo=etiqueta`} className="rounded-lg border px-3 py-2 text-sm">📦 Etiqueta</a>
                  {(() => {
                    const msg = mensagemDoCartao(p.itens);
                    if (!msg && !cupomEscolhido) return null;
                    const rotulo = msg ? (cupomEscolhido ? "💌 Cartão + 🎟️ cupom" : "💌 Imprimir cartão") : "🎟️ Imprimir cupom";
                    return <button type="button" onClick={() => imprimirCartao(msg, { nome: loja.nome, cor, link: `${window.location.origin}/${slug}` }, cupomEscolhido)} className="rounded-lg border border-pink-300 bg-pink-50 px-3 py-2 text-sm font-semibold text-pink-800">{rotulo}</button>;
                  })()}
                  {temClicker(p.itens) && (
                    <button type="button" onClick={() => imprimirCuidados(p, { slug, nome: loja.nome, cor })} className="rounded-lg border border-violet-300 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-800">🧸 Cartão de cuidados + QR</button>
                  )}
                  <button type="button" onClick={() => duplicar(p)} className="rounded-lg border px-3 py-2 text-sm">📄 Duplicar</button>
                  <button type="button" onClick={() => atualizar(p, { teste: !p.teste })} className="rounded-lg border px-3 py-2 text-sm"
                    title="Pedido de teste não entra nas estatísticas">{p.teste ? "✓ É teste" : "🧪 Marcar como teste"}</button>
                  <button type="button" onClick={() => apagar(p)} className="rounded-lg border px-3 py-2 text-sm text-red-600" aria-label="Apagar pedido">🗑️</button>
                </div>
                {p.tipo === "pedido" && (
                  <PagamentoPedido p={p} lojaId={loja.id} cor={cor} aoSalvar={async (campos) => { await atualizar(p, campos as Partial<Pedido>); }} />
                )}
                {p.tipo === "pedido" && p.status !== "cancelado" && (
                  <FotosProducao fotos={p.fotos_producao ?? []} pasta={`${slug}/producao`} codigo={p.codigo} cliente={p.cliente_nome} whatsapp={p.cliente_whatsapp ?? null} loja={loja.nome}
                    aoMudar={async (fotos) => { await atualizar(p, { fotos_producao: fotos }); }} />
                )}
                <label className="mt-2 flex flex-wrap items-center gap-2 text-sm">📅 Previsão de entrega:
                  <input type="date" defaultValue={p.previsao_entrega ?? ""} className="rounded-lg border bg-stone-50 px-2 py-1"
                    onChange={(e) => atualizar(p, { previsao_entrega: e.target.value || null })} />
                  <span className="text-xs opacity-60">(o cliente vê no acompanhamento)</span>
                </label>
                <textarea defaultValue={p.nota_loja ?? ""} rows={2} placeholder="💬 Recado para o cliente. Salva ao sair do campo."
                  onBlur={(e) => e.target.value !== (p.nota_loja ?? "") && atualizar(p, { nota_loja: e.target.value || null })}
                  className="mt-2 w-full rounded-lg border bg-stone-50 p-2 text-sm" />
              </article>
            );
          })}
        </div>
      ))}
    </>
  );
}
