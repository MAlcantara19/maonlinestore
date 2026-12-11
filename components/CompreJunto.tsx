"use client";
// =====================================================================
// 🛍️ COMPRE JUNTO — na sacola, sugere até 4 produtos baratinhos da loja
// (até R$ 20) que ainda não estão nela. Um toque e já entra.
// =====================================================================
import { useEffect, useState } from "react";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { adicionarAoCarrinho, formatarPreco } from "@/lib/carrinho";

type Sugestao = { id: string; nome: string; preco: number; foto: string | null };

export default function CompreJunto({ lojaId, slug, cor, noCarrinho }: { lojaId: string; slug: string; cor: string; noCarrinho: string[] }) {
  const [lista, setLista] = useState<Sugestao[]>([]);
  useEffect(() => {
    supabaseNavegador().from("produtos").select("id, nome, preco, disponibilidade, variacoes(id, preco, ativa), midias(url, tipo, ordem)")
      .eq("loja_id", lojaId).eq("ativo", true).is("excluido_em", null).neq("disponibilidade", "esgotado").limit(60)
      .then(({ data }: { data: { id: string; nome: string; preco: number | null; variacoes: { id: string; preco: number | null; ativa: boolean }[]; midias: { url: string; tipo: string; ordem: number }[] }[] | null }) => {
        const itens = (data ?? []).map((p) => {
          const vs = p.variacoes.filter((v) => v.ativa);
          // só produtos de preço único (sem escolher opção) entram aqui
          if (vs.length > 1) return null;
          const preco = vs[0]?.preco ?? p.preco;
          const foto = [...p.midias].filter((m) => m.tipo === "foto").sort((a, b) => a.ordem - b.ordem)[0]?.url ?? null;
          return preco != null && Number(preco) <= 20 ? { id: p.id, nome: p.nome, preco: Number(preco), foto, variacao: vs[0]?.id ?? "unico" } : null;
        }).filter(Boolean) as (Sugestao & { variacao: string })[];
        setLista(itens.sort(() => Math.random() - 0.5).slice(0, 8));
      }, () => {});
  }, [lojaId]);

  const mostrar = lista.filter((s) => !noCarrinho.includes(s.id)).slice(0, 4);
  if (!mostrar.length) return null;
  return (
    <div className="my-3 rounded-2xl border p-3" style={{ borderColor: `${cor}44` }}>
      <p className="mb-2 text-sm font-bold">🛍️ Leve junto (até R$ 20)</p>
      <div className="grid grid-cols-2 gap-2">
        {mostrar.map((s) => (
          <button key={s.id} type="button" onClick={() => adicionarAoCarrinho(slug, { chave: `${s.id}|${(s as Sugestao & { variacao: string }).variacao}`, produtoId: s.id, nome: s.nome, tamanho: null, cor: null, preco: s.preco, quantidade: 1, observacao: "", prazo: null, foto: s.foto })}
            className="flex items-center gap-2 rounded-xl border bg-white p-1.5 text-left text-xs">
            <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-stone-100">{s.foto && <img src={s.foto} alt="" className="h-full w-full object-cover" />}</span>
            <span className="min-w-0 flex-1"><span className="line-clamp-2 font-semibold">{s.nome}</span><b style={{ color: cor }}>{formatarPreco(s.preco)}</b></span>
            <span className="text-lg font-bold" style={{ color: cor }}>+</span>
          </button>
        ))}
      </div>
    </div>
  );
}
