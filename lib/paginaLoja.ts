// =====================================================================
// Carrega a loja (com o menu) para as páginas extras da loja:
// indique, orçamento, presente para, como é feito, clube...
// =====================================================================
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { buscarMenuDaLoja } from "@/lib/menu";
import type { Loja } from "@/lib/tipos";
import { lerPaginas, type Paginas } from "@/lib/paginas";

export const COLUNAS_LOJA_BASICA = "id, slug, nome, descricao, cor, logo_url, logo_ajuste, logo_zoom, logo_fundo, whatsapp, aviso_pedido, cor_secundaria, cor_fundo, fonte, instagram, fundo_tipo, fundo_url, fundo_opacidade, fundo_animacao, fundo_cor, logo_borda_cor, logo_borda, banner_url, banner_escurecer, razao_social, documento, endereco, email_contato, fretes, frete_cep, cep_origem, desconto_pix, boas_vindas_pct, fidelidade_a_cada, fidelidade_premio_pct, aniversario_pct, indicacao_pct, slides, presente";

export async function carregarLoja(slug: string) {
  const { data: loja } = await supabase.from("lojas").select(COLUNAS_LOJA_BASICA).eq("slug", slug).eq("ativa", true).maybeSingle<Loja>();
  if (!loja) notFound();
  const menu = await buscarMenuDaLoja(loja.id);
  return { loja, menu, cor: loja.cor ?? "#6b3fd4" };
}

// Campos novos (atualização 36) — se o SQL não rodou, volta vazio sem quebrar
export async function extrasDaLoja(lojaId: string) {
  const { data, error } = await supabase.from("lojas").select("cashback_pct, cashback_avaliacao_pct, cashback_indicacao_pct, indicado_pct, frete_gratis_acima, clube").eq("id", lojaId).maybeSingle();
  if (error || !data) return null;
  return data as { cashback_pct: number; cashback_avaliacao_pct: number; cashback_indicacao_pct: number; indicado_pct: number | null; frete_gratis_acima: number | null; clube: Clube | null };
}

export type Clube = { ativo: boolean; nome: string; preco: number; descricao: string; beneficios: string[]; colecaoId?: string | null };
export const CLUBE_PADRAO: Clube = {
  ativo: false, nome: "Clube Vitra", preco: 29.9,
  descricao: "Todo mês você escolhe 1 lançamento do mês e recebe em casa (ou retira), com preço de assinante.",
  beneficios: ["1 peça dos lançamentos do mês à sua escolha", "10% de desconto em qualquer compra da loja", "Acesso antes de todo mundo às novidades", "Cancele quando quiser, sem multa"],
};

// 📄 Personalização das páginas (att 40). Sem a coluna (SQL não rodado): volta o padrão.
export async function paginasDaLoja(lojaId: string): Promise<Paginas> {
  const { data, error } = await supabase.from("lojas").select("paginas").eq("id", lojaId).maybeSingle();
  return lerPaginas(error ? null : (data as { paginas?: unknown } | null)?.paginas);
}
