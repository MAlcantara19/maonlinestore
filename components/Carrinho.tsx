"use client";
// =====================================================================
// CARRINHO — itens, quantidades, cupom de desconto, nome, data e
// urgência. Dois botões:
//   📝 Pedir orçamento   ✅ Finalizar pedido
// Ao enviar: o pedido é SALVO (ganha um código, ex.: #A3F9K2) e abre o
// WhatsApp da loja com a mensagem pronta e o link de acompanhamento.
// =====================================================================
import CalculoFrete, { chaveFrete } from "@/components/CalculoFrete";
import Portal from "@/components/Portal";
import { linkWhatsApp } from "@/lib/whatsapp";
import Link from "next/link";
import { useEffect, useState } from "react";
import { adicionarAoCarrinho, salvarCarrinho, usarCarrinho, type ItemCarrinho } from "@/lib/carrinho";
import { formatarPreco } from "@/lib/formato";
import { montarMensagem } from "@/lib/mensagem";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import type { Loja } from "@/lib/tipos";
import Magnetico from "@/components/Magnetico";
import { registrarEvento } from "@/lib/eventos";
import { IconeTelefone } from "@/components/Icones";
import CompreJunto from "@/components/CompreJunto";
import { lerPaginas, taxaUrgencia, textoTaxaUrgencia, type Politicas } from "@/lib/paginas";

type Cupom = { codigo: string; tipo: "porcentagem" | "valor"; valor: number; minimo: number | null; so_clicker?: boolean | null; primeira?: boolean | null };

export default function Carrinho({ loja }: { loja: Loja }) {
  const todos = usarCarrinho(loja.slug);
  // Itens marcados para ESTE pedido (os desmarcados continuam no carrinho)
  const [fora, setFora] = useState<string[]>([]);
  const chaveItem = (i: { chave: string; observacao?: string }) => `${i.chave}§${i.observacao ?? ""}`;
  const itens = todos.filter((i) => !fora.includes(chaveItem(i)));
  const cor = loja.cor ?? "#333";
  const [nome, setNome] = useState("");
  const [data, setData] = useState("");
  const [urgente, setUrgente] = useState(false);
  const [textoCupom, setTextoCupom] = useState("");
  const [cupom, setCupom] = useState<Cupom | null>(null);
  const [avisoCupom, setAvisoCupom] = useState("");
  // 🎁 Primeira compra (pelo WhatsApp): vale o MAIOR entre cupom e boas-vindas (não somam)
  const [primeira, setPrimeira] = useState(false);
  const [indicadoPor, setIndicadoPor] = useState<string | null>(null);
  // 💰 Cashback, 🚚 frete grátis e 🤝 desconto do amigo indicado (atualização 36; sem ela, nada muda)
  const [extras, setExtras] = useState<{ freteGratis: number | null; indicadoPct: number | null; cashbackPct: number }>({ freteGratis: null, indicadoPct: null, cashbackPct: 0 });
  const [saldo, setSaldo] = useState(0);
  const [usarSaldo, setUsarSaldo] = useState(false);
  useEffect(() => {
    supabaseNavegador().from("lojas").select("frete_gratis_acima, indicado_pct, cashback_pct").eq("id", loja.id).maybeSingle()
      .then(({ data, error }: { data: { frete_gratis_acima: number | null; indicado_pct: number | null; cashback_pct: number | null } | null; error: unknown }) => {
        if (!error && data) setExtras({ freteGratis: data.frete_gratis_acima != null ? Number(data.frete_gratis_acima) : null, indicadoPct: data.indicado_pct, cashbackPct: Number(data.cashback_pct ?? 0) });
      }, () => {});
  }, [loja.id]);
  // ⏳ Prazos, frete, retirada e taxa de urgência da loja (painel → Páginas da loja)
  const [pol, setPol] = useState<Politicas>(() => lerPaginas(null).politicas);
  const [polDaLoja, setPolDaLoja] = useState(false); // a loja já escreveu os prazos dela no painel?
  useEffect(() => {
    supabaseNavegador().from("lojas").select("paginas").eq("id", loja.id).maybeSingle()
      .then(({ data, error }: { data: { paginas?: { politicas?: unknown } | null } | null; error: unknown }) => {
        if (error) return;
        setPol(lerPaginas(data?.paginas).politicas);
        setPolDaLoja(!!data?.paginas?.politicas);
      }, () => {});
  }, [loja.id]);
  const [enviando, setEnviando] = useState(false);
  const [aviao, setAviao] = useState(false); // ✈️ animação do envio

  // Cupom que veio por link (?cupom=...) já entra aplicado
  const [meusPedidos, setMeusPedidos] = useState<PedidoGuardado[]>([]);
  useEffect(() => {
    try {
      const guardado = localStorage.getItem(`cupom:${loja.slug}`);
      if (guardado) setTextoCupom(guardado);
      setMeusPedidos(JSON.parse(localStorage.getItem(`meus-pedidos:${loja.slug}`) ?? "[]"));
    } catch {}
  }, [loja.slug]);
  useEffect(() => {
    if (textoCupom && !cupom && itens.length) aplicarCupom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoCupom, itens.length]);

  // Muda a quantidade de um item; se chegar a zero, remove.
  function mudarQuantidade(indice: number, delta: number) {
    const novos = [...todos];
    novos[indice] = { ...novos[indice], quantidade: novos[indice].quantidade + delta };
    if (novos[indice].quantidade <= 0) registrarEvento(loja.slug, "carrinho_remove", novos[indice].produtoId); // estatísticas
    salvarCarrinho(loja.slug, novos.filter((i) => i.quantidade > 0));
  }

  // Contas (os itens "sob consulta" ficam fora do total)
  const subtotal = itens.reduce((s, i) => s + (i.preco ?? 0) * i.quantidade, 0);
  const temSobConsulta = itens.some((i) => i.preco == null);
  // 🖐️ Cupom "só clicker": todos os itens precisam ser clickers montados
  const soClickers = itens.length > 0 && itens.every((i) => i.chave.startsWith("clicker|"));
  const cupomVale = cupom && (!cupom.minimo || subtotal >= Number(cupom.minimo)) && (!cupom.so_clicker || soClickers) && (!cupom.primeira || primeira);
  const descontoCupom = cupom && cupomVale
    ? Math.min(subtotal, cupom.tipo === "porcentagem" ? (subtotal * Number(cupom.valor)) / 100 : Number(cupom.valor))
    : 0;
  // Primeira compra: vale o maior entre boas-vindas e o desconto de quem veio indicado
  const pctPrimeira = Math.max(loja.boas_vindas_pct ?? 0, indicadoPor && extras.indicadoPct ? extras.indicadoPct : 0);
  const descontoBoasVindas = primeira && pctPrimeira ? Math.round(subtotal * pctPrimeira) / 100 : 0;
  const usaBoasVindas = descontoBoasVindas > descontoCupom;
  const desconto = Math.max(descontoCupom, descontoBoasVindas);
  const cashbackUsado = usarSaldo ? Math.min(saldo, Math.max(0, subtotal - desconto)) : 0;
  // Entrega/frete (opções cadastradas pela loja)
  const fretes = loja.fretes ?? [];
  const [entrega, setEntrega] = useState("");
  const freteEscolhido = fretes.find((f) => f.nome === entrega);
  // 🚚 Frete grátis acima de um valor (se a loja ligou)
  const freteGratis = extras.freteGratis != null && subtotal - desconto >= extras.freteGratis;
  const valorFrete = freteEscolhido && !freteGratis ? Number(freteEscolhido.valor) || 0 : 0;
  const [avisoEntrega, setAvisoEntrega] = useState(false);
  const [telefone, setTelefone] = useState(""); // WhatsApp do cliente (para os avisos do pedido)
  const [aniversario, setAniversario] = useState(""); // dd/mm (opcional)
  useEffect(() => {
    try { setAniversario(localStorage.getItem("meu-aniversario") ?? ""); setIndicadoPor(localStorage.getItem(`indicacao:${loja.slug}`)); } catch {}
  }, [loja.slug]);
  const aniversarioData = (() => { const [d, m] = aniversario.split("/").map(Number); return d >= 1 && d <= 31 && m >= 1 && m <= 12 ? `2000-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : null; })();
  useEffect(() => { try { setTelefone(localStorage.getItem("meu-whatsapp") ?? ""); } catch {} }, []);
  // 🎁 Embalagem de presente (opcional)
  const [presente, setPresente] = useState(false);
  const [cartao, setCartao] = useState("");
  const [semPreco, setSemPreco] = useState(false);
  const [querCartao, setQuerCartao] = useState(false);
  const valorPresente = presente && loja.presente?.ativo ? Number(loja.presente.preco) || 0 : 0;
  // ⚡ Urgência: taxa da loja (só cobrada se der para encaixar — confirmada no WhatsApp)
  const valorUrgencia = urgente ? taxaUrgencia(pol.urgencia, Math.max(0, subtotal - desconto)) : 0;
  const total = subtotal - desconto - cashbackUsado + valorFrete + valorPresente + valorUrgencia;
  // Itens que vão no pedido (com a embalagem, se escolhida)
  const comEmbalagem = presente && !!loja.presente?.ativo;
  const itemUrgencia: ItemCarrinho[] = valorUrgencia > 0
    ? [{ chave: "urgencia", produtoId: "", nome: "⚡ Taxa de urgência", tamanho: null, cor: null, preco: valorUrgencia, quantidade: 1, prazo: null, foto: null, observacao: "Só se der para encaixar na produção: a loja confirma antes" }]
    : [];
  const itensSemTaxa: ItemCarrinho[] = comEmbalagem
    ? [...itens, { chave: "presente", produtoId: "", nome: "🎁 Embalagem de presente", tamanho: null, cor: null, preco: valorPresente, quantidade: 1, prazo: null, foto: loja.presente!.foto ?? null,
        observacao: [cartao.trim() && `Cartão: "${cartao.trim()}"`, semPreco && "Não mandar preço/nota junto (é presente)"].filter(Boolean).join(" · ") } as ItemCarrinho]
    : querCartao && cartao.trim()
      // 💌 Só o cartão (sem embalagem): vai como um item grátis, para a loja imprimir
      ? [...itens, { chave: "cartao", produtoId: "", nome: "💌 Cartão impresso", tamanho: null, cor: null, preco: 0, quantidade: 1, prazo: null, foto: null, observacao: `Cartão: "${cartao.trim()}"` } as ItemCarrinho]
      : itens;
  const itensEnvio = [...itensSemTaxa, ...itemUrgencia];
  // ⚡ Preço no Pix / à vista (desconto da loja)
  const totalPix = loja.desconto_pix ? Math.round((subtotal - desconto) * (100 - loja.desconto_pix)) / 100 + valorFrete + valorPresente + valorUrgencia - cashbackUsado : null;
  useEffect(() => {
    const tel = telefone.replace(/\D/g, "");
    if ((!loja.boas_vindas_pct && !cupom?.primeira && !(indicadoPor && extras.indicadoPct)) || tel.length < 10) { setPrimeira(false); return; }
    const t = setTimeout(() => {
      supabaseNavegador().rpc("primeira_compra", { p_slug: loja.slug, p_telefone: tel }).then(({ data }: { data: boolean | null }) => setPrimeira(!!data), () => setPrimeira(false));
    }, 500);
    return () => clearTimeout(t);
  }, [telefone, loja.boas_vindas_pct, loja.slug, cupom?.primeira, indicadoPor, extras.indicadoPct]);
  // 💰 Saldo de cashback deste WhatsApp
  useEffect(() => {
    const tel = telefone.replace(/\D/g, "");
    if (tel.length < 10) { setSaldo(0); return; }
    const t = setTimeout(() => {
      supabaseNavegador().rpc("saldo_cashback", { p_slug: loja.slug, p_telefone: tel }).then(({ data, error }: { data: number | null; error: unknown }) => setSaldo(error ? 0 : Number(data ?? 0)), () => setSaldo(0));
    }, 500);
    return () => clearTimeout(t);
  }, [telefone, loja.slug]);
  // ⭐ Fidelidade: quanto falta para o próximo prêmio (só a porcentagem)
  const [fidelidade, setFidelidade] = useState<{ progresso: number; premio: number } | null>(null);
  useEffect(() => {
    const tel = telefone.replace(/\D/g, "");
    if (!loja.fidelidade_a_cada || tel.length < 10) { setFidelidade(null); return; }
    const t = setTimeout(() => {
      supabaseNavegador().rpc("fidelidade_progresso", { p_slug: loja.slug, p_telefone: tel })
        .then(({ data }: { data: { progresso: number; premio: number }[] | null }) => setFidelidade(data?.[0] ?? null), () => setFidelidade(null));
    }, 600);
    return () => clearTimeout(t);
  }, [telefone, loja.fidelidade_a_cada, loja.slug]);

  // Pergunta ao banco se o cupom vale (os códigos não ficam expostos no site)
  async function aplicarCupom() {
    if (!textoCupom.trim()) return;
    const { data: r } = await supabaseNavegador().rpc("validar_cupom", { p_loja: loja.id, p_codigo: textoCupom });
    const achado = (r as Cupom[] | null)?.[0];
    if (!achado) { setCupom(null); setAvisoCupom("Cupom inválido ou vencido 😕"); return; }
    setCupom(achado);
    setAvisoCupom(achado.minimo && subtotal < Number(achado.minimo) ? `Vale para compras a partir de ${formatarPreco(Number(achado.minimo))}`
      : achado.so_clicker && !soClickers ? "🖐️ Este cupom vale só para pedidos que tenham apenas clickers montados."
      : achado.primeira ? "✓ Cupom de primeira compra! Preencha seu WhatsApp para confirmar." : "✓ Cupom aplicado!");
  }

  async function enviar(tipo: "pedido" | "orcamento") {
    try { if (telefone.trim()) localStorage.setItem("meu-whatsapp", telefone.trim()); if (aniversarioData) localStorage.setItem("meu-aniversario", aniversario); } catch {}
    // Loja com opções de entrega: precisa escolher uma antes de enviar
    if (fretes.length && !freteEscolhido) { setAvisoEntrega(true); return; }
    setEnviando(true);
    setAviao(true); // ✈️ o pedido "voa"
    // Abre a aba JÁ no clique (se esperar o banco, alguns celulares bloqueiam a janela nova)
    const janela = window.open("", "_blank");
    // 1) Salva o pedido e pega o código (se falhar, envia mesmo assim, sem código)
    let codigo: string | null = null;
    try {
      const { data: r } = await supabaseNavegador().rpc("criar_pedido", {
        p_loja: loja.id, p_tipo: tipo, p_nome: nome || null,
        p_itens: itensEnvio.map((i) => {
          const variacao = i.chave.split("|")[1];
          return { nome: i.nome, opcao: i.opcao ?? null, quantidade: i.quantidade, tamanho: i.tamanho, cor: i.cor, preco: i.preco, observacao: i.observacao,
            produto_id: i.produtoId || null, variacao_id: variacao && variacao !== "unico" ? variacao : null, foto: i.foto ?? null, personalizacao: i.personalizacao ?? null, ...(i.clicker ? { clicker: i.clicker } : {}) };
        }),
        p_total: total, p_desconto: desconto || null, p_cupom: usaBoasVindas ? "PRIMEIRA-COMPRA" : cupomVale ? cupom!.codigo : null, p_data: data || null, p_urgente: urgente,
        p_entrega: freteEscolhido?.nome ?? null, p_frete: freteEscolhido ? valorFrete : null,
        p_telefone: telefone.replace(/\D/g, "") || null,
        p_aniversario: aniversarioData, p_indicado_por: indicadoPor,
      });
      codigo = (r as string) ?? null;
    } catch {}
    // 🔔 Avisa no celular de quem cuida da loja (notificação push)
    // 💰 Desconta o cashback usado (o banco confere o saldo)
    if (codigo && cashbackUsado > 0) await supabaseNavegador().rpc("usar_cashback", { p_codigo: codigo, p_valor: cashbackUsado }).then(() => {}, () => {});
    if (codigo) fetch("/api/push/pedido", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ codigo }), keepalive: true }).catch(() => {});

    // Estatísticas: o pedido entra no histórico com o código e o nome que a pessoa digitou
    registrarEvento(loja.slug, tipo === "orcamento" ? "whatsapp" : "pedido", null, codigo ? `#${codigo}${nome.trim() ? ` · ${nome.trim()}` : ""}` : null);

    // Guarda o pedido no aparelho do cliente ("Seus pedidos recentes")
    if (codigo) {
      try {
        // Guarda também os itens (para o "🔁 Pedir de novo")
        const lista = [{ codigo, quando: new Date().toISOString(), total, itens: itens.map((i) => ({ ...i })) }, ...meusPedidos].slice(0, 10);
        localStorage.setItem(`meus-pedidos:${loja.slug}`, JSON.stringify(lista));
        setMeusPedidos(lista);
      } catch {}
    }

    // 2) Monta a mensagem bonita e abre o WhatsApp da loja
    const mensagem = montarMensagem({
      tipo, loja: loja.nome, codigo, nome, itens: itensEnvio, subtotal: subtotal + valorPresente + valorUrgencia, desconto, cupom: !usaBoasVindas && cupomVale ? cupom!.codigo : null,
      boasVindas: usaBoasVindas ? { pct: pctPrimeira, valor: descontoBoasVindas } : null,
      cashback: cashbackUsado || null,
      pix: totalPix != null ? { pct: loja.desconto_pix!, valor: totalPix } : null,
      total, temSobConsulta, data, urgente, linkAcompanhar: codigo ? `${window.location.origin}/pedido/${codigo}` : null,
      entrega: freteEscolhido?.nome ?? null, frete: freteEscolhido ? valorFrete : null,
      prazo: polDaLoja && pol.producao ? pol.producao.split(/(?<=\.)\s/).find((x) => /\d/.test(x)) ?? pol.producao : null,
      freteEstimado: (() => {
        try {
          const e = JSON.parse(localStorage.getItem(chaveFrete(loja.slug)) ?? "null");
          return e ? `${e.cidade} - ${e.uf} (CEP ${e.cep}): ${e.valor == null ? "a combinar" : e.valor === 0 ? "grátis" : `cerca de ${formatarPreco(e.valor)}`}` : null;
        } catch { return null; }
      })(),
    });
    const numero = (loja.whatsapp ?? "").replace(/\D/g, "");
    const url = linkWhatsApp(numero, mensagem);
    // Espera o aviãozinho terminar e abre o WhatsApp na aba já aberta (ou nesta mesma)
    setTimeout(() => {
      if (janela) janela.location.href = url;
      else window.location.href = url;
      // Pedido enviado: saem do carrinho só os itens que foram no pedido
      if (tipo === "pedido") { salvarCarrinho(loja.slug, todos.filter((i) => fora.includes(chaveItem(i)))); setFora([]); }
      setAviao(false);
      setEnviando(false);
    }, 1300);
  }

  if (todos.length === 0) {
    return (
      <div className="mt-8 text-center">
        <p className="opacity-70">Seu carrinho está vazio.</p>
        <Link href={`/${loja.slug}`} className="mt-3 inline-block font-semibold underline">Ver produtos</Link>
        <PedidosRecentes lista={meusPedidos} cor={cor} slug={loja.slug} />
      </div>
    );
  }

  const campo = "w-full rounded-lg border bg-white px-3 py-2 text-sm";

  return (
    <div className="mt-4">
      {/* Itens */}
      {todos.length > 1 && (
        <p className="mb-1 text-xs opacity-60">☑️ Desmarque o que <b>não</b> quer pedir agora — continua guardado no carrinho.</p>
      )}
      {todos.map((i, indice) => (
        <div key={`${i.chave}-${i.observacao}`} className="flex items-start justify-between gap-3 border-b py-3">
          {/* Marcar/desmarcar para este pedido */}
          {todos.length > 1 && (
            <input type="checkbox" className="mt-6 h-5 w-5 shrink-0" checked={!fora.includes(chaveItem(i))} aria-label="Incluir neste pedido"
              onChange={() => setFora((f) => (f.includes(chaveItem(i)) ? f.filter((x) => x !== chaveItem(i)) : [...f, chaveItem(i)]))} />
          )}
          {/* Foto do produto */}
          <span className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-black/5 ${fora.includes(chaveItem(i)) ? "opacity-40" : ""}`}>
            {i.foto ? <img src={i.foto} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-2xl">📦</span>}
          </span>
          <div className="min-w-0 flex-1">
            <b>{i.nome}</b>
            {[i.opcao, i.tamanho, i.cor].some(Boolean) && <p className="text-sm opacity-70">{[i.opcao, i.tamanho, i.cor].filter(Boolean).join(" · ")}</p>}
            {i.personalizacao && <p className="text-xs">✍️ “{i.personalizacao}”</p>}
            <p className="text-sm">
              {i.preco != null
                ? <>{i.quantidade} × {formatarPreco(i.preco)} = <b>{formatarPreco(i.preco * i.quantidade)}</b></>
                : <span className="opacity-70">💬 sob consulta</span>}
              {i.prazo && <span className="ml-1 text-xs opacity-60">· ⏳ {i.prazo}</span>}
            </p>
            {i.observacao && (() => {
              const partes = i.observacao.split(i.observacao.includes("\n") ? "\n" : " · ").map((x) => x.trim()).filter(Boolean);
              return partes.length > 2 ? (
                <details className="mt-1 rounded-lg bg-black/5 px-2 py-1 text-xs">
                  <summary className="cursor-pointer font-semibold">📋 Ver a personalização ({partes.length} detalhes)</summary>
                  <ul className="mt-1 space-y-0.5 opacity-80">{partes.map((x, k) => <li key={k}>• {x}</li>)}</ul>
                </details>
              ) : <p className="text-xs opacity-70">✏️ {i.observacao}</p>;
            })()}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button className="h-8 w-8 rounded border" onClick={() => mudarQuantidade(indice, -1)}>−</button>
            <span>{i.quantidade}</span>
            <button className="h-8 w-8 rounded border" onClick={() => mudarQuantidade(indice, 1)}>+</button>
          </div>
        </div>
      ))}

      {/* Cupom */}
      <div className="mt-4">
        <div className="flex gap-2">
          <input className={campo} placeholder="🏷️ Cupom de desconto" value={textoCupom}
            onChange={(e) => { setTextoCupom(e.target.value.toUpperCase()); setAvisoCupom(""); }}
            onKeyDown={(e) => e.key === "Enter" && aplicarCupom()} />
          <button type="button" onClick={aplicarCupom} className="texto-cor borda-cor shrink-0 rounded-lg border px-4 text-sm font-semibold" style={{ borderColor: cor, color: cor }}>Aplicar</button>
        </div>
        {avisoCupom && <p className={`mt-1 text-xs ${avisoCupom.startsWith("✓") ? "text-green-700" : "text-red-600"}`}>{avisoCupom}</p>}
        {cupom && !cupomVale && cupom.so_clicker && !soClickers && <p className="mt-1 text-xs text-amber-700">🖐️ O cupom {cupom.codigo} vale só com clickers no carrinho (desmarque os outros itens para usar).</p>}
        {cupom && !cupomVale && cupom.primeira && !primeira && telefone.replace(/\D/g, "").length >= 10 && <p className="mt-1 text-xs text-amber-700">O cupom {cupom.codigo} é só para a primeira compra deste WhatsApp.</p>}
      </div>

      {/* Valores */}
      <div className="mt-4 space-y-1 text-sm">
        <b className="block text-sm">🧾 Resumo do pedido</b>
        {(
          <>
            <p className="flex justify-between"><span>Produtos ({itens.reduce((s2, i) => s2 + i.quantidade, 0)} {itens.reduce((s2, i) => s2 + i.quantidade, 0) === 1 ? "item" : "itens"})</span><span>{formatarPreco(subtotal)}</span></p>
            {desconto > 0 && (usaBoasVindas
              ? <p className="flex justify-between text-green-700"><span>🎁 Primeira compra ({loja.boas_vindas_pct}%)</span><span>− {formatarPreco(desconto)}</span></p>
              : <p className="flex justify-between text-green-700"><span>🏷️ Cupom {cupom!.codigo}</span><span>− {formatarPreco(desconto)}</span></p>)}
            {freteEscolhido
              ? !freteGratis && <p className="flex justify-between"><span>🚚 {freteEscolhido.nome}</span><span>{valorFrete ? formatarPreco(valorFrete) : "grátis"}</span></p>
              : <p className="flex justify-between opacity-70"><span>🚚 Entrega / frete</span><span>{fretes.length ? "escolha abaixo" : "a combinar"}</span></p>}
          </>
        )}
        {valorUrgencia > 0 && <p className="flex justify-between text-amber-800"><span>⚡ Taxa de urgência <span className="text-xs">(só se der para encaixar)</span></span><span>{formatarPreco(valorUrgencia)}</span></p>}
        {valorPresente > 0 && <p className="flex justify-between text-sm"><span>🎁 Embalagem de presente</span><span>{formatarPreco(valorPresente)}</span></p>}
        <CompreJunto lojaId={loja.id} slug={loja.slug} cor={cor} noCarrinho={todos.map((i) => i.produtoId)} />
        {cashbackUsado > 0 && <p className="flex justify-between text-green-700"><span>💰 Cashback usado</span><span>− {formatarPreco(cashbackUsado)}</span></p>}
        {freteEscolhido && freteGratis && <p className="flex justify-between text-green-700"><span>🚚 Frete</span><span>grátis 🎉</span></p>}
        {extras.freteGratis != null && !freteGratis && subtotal > 0 && (
          <div className="my-1 text-xs">
            <p>🚚 Faltam <b>{formatarPreco(extras.freteGratis - (subtotal - desconto))}</b> para o <b>frete grátis</b>!</p>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full" style={{ width: `${Math.min(100, ((subtotal - desconto) / extras.freteGratis) * 100)}%`, background: cor }} /></div>
          </div>
        )}
        <p className="flex justify-between text-lg font-bold"><span>Total estimado</span><span className="texto-cor" style={{ color: cor }}>{formatarPreco(total)}</span></p>
        {temSobConsulta && <p className="text-right text-xs opacity-70">+ itens sob consulta</p>}
        {/* Cartão × Pix */}
        {totalPix != null && total > 0 && (
          <div className="mt-2 grid grid-cols-2 gap-2 text-center text-sm">
            <div className="rounded-xl border p-2"><span className="block text-xs opacity-60">💳 Cartão (1x)</span><b>{formatarPreco(total)}</b></div>
            <div className="rounded-xl border-2 border-green-600 bg-green-50 p-2 text-green-800"><span className="block text-xs">⚡ Pix / à vista (−{loja.desconto_pix}%)</span><b>{formatarPreco(totalPix)}</b></div>
          </div>
        )}
        {fora.length > 0 && <p className="mt-1 text-right text-xs opacity-60">{fora.length} item(ns) fora deste pedido</p>}
      </div>

      {/* Dados do pedido */}
      <div className="mt-4 space-y-3 rounded-xl border p-3" style={{ borderColor: `${cor}44` }}>
        <label className="block text-sm font-semibold">👤 Seu nome <span className="font-normal opacity-60">(opcional)</span>
          <input className={`${campo} mt-1`} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Como podemos te chamar?" />
        </label>
        <label className="block text-sm font-semibold">📲 Seu WhatsApp <span className="font-normal opacity-60">(opcional — para receber o andamento do pedido)</span>
          <input type="tel" inputMode="tel" className={`${campo} mt-1`} value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="(24) 99999-9999" autoComplete="tel" />
          {saldo > 0 && (
            <label className="mt-2 flex items-center gap-2 rounded-xl bg-green-50 p-2 text-sm font-normal text-green-900">
              <input type="checkbox" checked={usarSaldo} onChange={(e) => setUsarSaldo(e.target.checked)} className="h-5 w-5" />
              <span>💰 Você tem <b>{formatarPreco(saldo)}</b> de cashback. Usar agora?</span>
            </label>
          )}
          {extras.cashbackPct > 0 && <span className="mt-1 block text-xs font-normal opacity-70">💰 Esta compra te devolve {extras.cashbackPct}% em cashback quando for entregue.</span>}
          {loja.boas_vindas_pct && !primeira && <span className="mt-1 block text-xs font-normal text-green-700">🎁 Primeira compra aqui? Coloque seu WhatsApp e ganhe {loja.boas_vindas_pct}% de desconto!</span>}
          {loja.aniversario_pct && (
            <span className="mt-2 flex items-center gap-2 text-xs font-normal">🎂 Seu aniversário (opcional — ganha {loja.aniversario_pct}% no mês):
              <input value={aniversario} onChange={(e) => setAniversario(e.target.value.replace(/[^\d/]/g, "").slice(0, 5))} placeholder="dd/mm" inputMode="numeric"
                className="w-20 rounded-lg border bg-white px-2 py-1 text-sm" />
            </span>
          )}
          {indicadoPor && <span className="mt-1 block text-xs font-normal text-green-700">🤝 Você chegou por indicação de um amigo — obrigado!</span>}
          {loja.indicacao_pct && telefone.replace(/\D/g, "").length >= 10 && (
            <button type="button" className="mt-1 block text-left text-xs font-semibold underline" style={{ color: cor }}
              onClick={async () => {
                const url = `${window.location.origin}/${loja.slug}?indicacao=${telefone.replace(/\D/g, "").slice(-9)}`;
                const texto = `Olha que legal a ${loja.nome}! 😍 Dá uma olhada:`;
                if (navigator.share) await navigator.share({ title: loja.nome, text: texto, url }).catch(() => {});
                else window.open(linkWhatsApp("", `${texto}\n${url}`), "_blank");
              }}>
              🤝 Indique amigos e ganhe {loja.indicacao_pct}% quando eles comprarem →
            </button>
          )}
          {fidelidade && (
            <span className="mt-2 block text-xs font-normal">
              ⭐ Programa de fidelidade: <b>{fidelidade.progresso}%</b> do caminho para ganhar <b>{fidelidade.premio}% de desconto</b>
              <span className="mt-1 block h-2 overflow-hidden rounded-full bg-black/10"><span className="block h-full rounded-full bg-amber-400" style={{ width: `${fidelidade.progresso}%` }} /></span>
            </span>
          )}
          {primeira && <span className="mt-1 block text-xs font-bold text-green-700">🎉 Primeira compra! Desconto de {loja.boas_vindas_pct}% aplicado{descontoCupom > descontoBoasVindas ? " (seu cupom é maior, então vale o cupom)" : ""}.</span>}
        </label>
        <label className="block text-sm font-semibold">📅 Para quando você precisa? <span className="font-normal opacity-60">(opcional)</span>
          <input type="date" className={`${campo} mt-1`} value={data} onChange={(e) => setData(e.target.value)} />
        </label>
        <CalculoFrete slug={loja.slug} regras={loja.frete_cep} cor={cor} exato={!!loja.cep_origem} itens={itens.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade }))} />
        {/* 🎁 Embalagem de presente */}
        {loja.presente?.ativo && (
          <div className="rounded-xl border-2 border-dashed p-3 text-sm" style={presente ? { borderColor: cor, background: `${cor}0d` } : {}}>
            <label className="flex items-center gap-3 font-semibold">
              <input type="checkbox" checked={presente} onChange={(e) => setPresente(e.target.checked)} className="h-5 w-5" />
              {loja.presente.foto && <img src={loja.presente.foto} alt="" className="h-12 w-12 rounded-lg object-cover" />}
              <span className="flex-1">🎁 Embalar para presente <span className="block text-xs font-normal opacity-70">{loja.presente.descricao}</span></span>
              <b>+ {formatarPreco(Number(loja.presente.preco) || 0)}</b>
            </label>
            {presente && (
              <div className="mt-2 space-y-2">
                <textarea rows={2} maxLength={200} value={cartao} onChange={(e) => setCartao(e.target.value)} placeholder="💌 Mensagem do cartãozinho (opcional)" className={`${campo} text-sm`} />
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={semPreco} onChange={(e) => setSemPreco(e.target.checked)} /> Não mandar preço junto (é presente)</label>
              </div>
            )}
          </div>
        )}
        {/* 💌 Cartão com mensagem (grátis, mesmo sem embalagem) */}
        {!(presente && loja.presente?.ativo) && (
          <div className="rounded-xl border border-dashed p-3 text-sm" style={querCartao ? { borderColor: cor, background: `${cor}0d` } : {}}>
            <label className="flex items-center gap-3 font-semibold">
              <input type="checkbox" checked={querCartao} onChange={(e) => setQuerCartao(e.target.checked)} className="h-5 w-5" />
              <span className="flex-1">💌 Mandar um cartão com mensagem <span className="block text-xs font-normal opacity-70">A gente imprime e envia junto — grátis</span></span>
            </label>
            {querCartao && (
              <textarea rows={2} maxLength={200} value={cartao} onChange={(e) => setCartao(e.target.value)} placeholder="Ex.: Feliz Natal, vó! Te amo muito 💜 — Ana" className={`${campo} mt-2 text-sm`} />
            )}
          </div>
        )}
        {fretes.length > 0 && (
          <label className="block text-sm font-semibold">🚚 Entrega
            <select className={`${campo} mt-1`} value={entrega} onChange={(e) => { setEntrega(e.target.value); setAvisoEntrega(false); }}
              style={avisoEntrega ? { borderColor: "#dc2626" } : {}}>
              <option value="">Escolha como receber...</option>
              {fretes.map((f) => <option key={f.nome} value={f.nome}>{f.nome} — {Number(f.valor) ? formatarPreco(Number(f.valor)) : "grátis"}</option>)}
            </select>
            {avisoEntrega && <span className="mt-1 block text-xs font-normal text-red-600">Escolha como você quer receber para enviar o pedido.</span>}
          </label>
        )}
        {/* ⏳ Prazos e entrega (regras da loja) */}
        <div className="rounded-xl bg-black/5 p-3 text-xs leading-relaxed">
          {polDaLoja && pol.producao && <p>⏳ <b>Produção:</b> {pol.producao}</p>}
          {polDaLoja && pol.retirada && <p className="mt-1">🏠 <b>Retirada:</b> {pol.retirada}</p>}
          {polDaLoja && pol.frete && <p className="mt-1">📦 <b>Frete:</b> {pol.frete}</p>}
          <Link href={`/${loja.slug}/duvidas`} className="mt-1 inline-block font-semibold underline" onClick={() => window.dispatchEvent(new Event("fechar-carrinho"))}>❓ Ver todas as dúvidas (prazos, frete, pagamento)</Link>
        </div>
        <label className="flex items-start gap-2 rounded-xl border p-3 text-sm" style={urgente ? { borderColor: "#d97706", background: "#fffbeb" } : {}}>
          <input type="checkbox" checked={urgente} onChange={(e) => setUrgente(e.target.checked)} className="mt-0.5 h-5 w-5" />
          <span>
            ⚡ <b>É urgente</b> <span className="opacity-70">(preciso antes do prazo normal)</span>
            {pol.urgencia.ativo && textoTaxaUrgencia(pol.urgencia) && <span className="block text-xs opacity-80">Taxa de urgência: {textoTaxaUrgencia(pol.urgencia)}.</span>}
            {urgente && pol.urgencia.texto && <span className="mt-1 block text-xs text-amber-900">{pol.urgencia.texto}</span>}
          </span>
        </label>
      </div>

      {/* Como funciona o pedido: aparece logo antes de enviar */}
      {loja.aviso_pedido && (
        <div className="mt-4 w-fit max-w-full whitespace-pre-line rounded-xl border p-4 text-sm"
          style={{ borderColor: cor, background: loja.cor_secundaria ? `${loja.cor_secundaria}55` : undefined }}>
          <b className="mb-1 block">Antes de enviar, fique atento:</b>
          {loja.aviso_pedido}
        </div>
      )}

      {/* Envio: 1) finalizar (principal) · 2) tirar dúvidas · 3) continuar comprando */}
      <div className="mt-4 space-y-2">
        <Magnetico forca={0.12}>
          <button onClick={() => enviar("pedido")} disabled={enviando || itens.length === 0}
            className="botao-vivo pulsar inline-flex w-full items-center justify-center gap-2 rounded-xl p-4 text-lg font-semibold text-white disabled:opacity-50">
            <span className="icone-tremer"><IconeTelefone /></span> Finalizar pedido
          </button>
        </Magnetico>
        <div className="grid gap-2 sm:grid-cols-2">
          <button onClick={() => enviar("orcamento")} disabled={enviando || itens.length === 0} className="texto-cor borda-cor rounded-xl border-2 p-3 font-semibold disabled:opacity-50" style={{ borderColor: cor, color: cor }}>
            💬 Tirar dúvidas antes
          </button>
          <Link href={`/${loja.slug}`} onClick={() => window.dispatchEvent(new Event("fechar-carrinho"))}
            className="rounded-xl border-2 border-stone-300 p-3 text-center font-semibold">
            🛍️ Continuar comprando
          </Link>
        </div>
      </div>
      <p className="mt-2 text-center text-xs opacity-60">“Finalizar” e “Tirar dúvidas” abrem o WhatsApp da loja com seus itens já escritos.</p>

      {/* ✈️ Tela "preparando seu pedido" + aviãozinho de papel */}
      {aviao && (
        <Portal>
        <div className="surgir fixed inset-0 z-[70] flex flex-col items-center justify-center gap-4 bg-white/90 text-stone-900 backdrop-blur-md">
          <span className="aviao text-6xl drop-shadow-lg">✈️</span>
          <b className="text-lg">Preparando seu pedido para a {loja.nome}... 🚀</b>
          <div className="h-2 w-64 overflow-hidden rounded-full bg-black/10">
            <div className="encher h-full rounded-full" style={{ background: cor }} />
          </div>
        </div>
        </Portal>
      )}
      <button onClick={() => { todos.forEach((i) => registrarEvento(loja.slug, "carrinho_remove", i.produtoId)); salvarCarrinho(loja.slug, []); }} className="mt-3 w-full text-sm underline opacity-70">
        Esvaziar carrinho
      </button>
      <PedidosRecentes lista={meusPedidos} cor={cor} slug={loja.slug} />
    </div>
  );
}

// Pedidos que esta pessoa já enviou (guardados só no aparelho dela)
type PedidoGuardado = { codigo: string; quando: string; total: number; itens?: ItemCarrinho[] };

// Pedidos que esta pessoa já enviou (guardados só no aparelho dela), com "🔁 Pedir de novo"
function PedidosRecentes({ lista, cor, slug }: { lista: PedidoGuardado[]; cor: string; slug: string }) {
  if (!lista.length) return null;
  return (
    <div className="mt-6 text-left">
      <b className="text-sm">🧾 Seus pedidos recentes</b>
      <div className="mt-2 space-y-1">
        {lista.slice(0, 5).map((p) => (
          <div key={p.codigo} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
            <a href={`/pedido/${p.codigo}`} className="texto-cor font-mono font-bold" style={{ color: cor }}>#{p.codigo}</a>
            <span className="flex-1 opacity-70">{new Date(p.quando).toLocaleDateString("pt-BR")} · {formatarPreco(p.total)}</span>
            {p.itens?.length ? (
              <button type="button" className="rounded-full border px-2 py-0.5 text-xs" onClick={() => p.itens!.forEach((i) => adicionarAoCarrinho(slug, i))}>🔁 Pedir de novo</button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
