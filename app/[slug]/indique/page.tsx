// =====================================================================
// 🤝 INDIQUE E GANHE (endereço: /vitraforma/indique)
// A pessoa coloca o WhatsApp e ganha um link só dela. Quem compra pelo
// link ganha desconto na 1ª compra; quem indicou ganha cashback quando
// o pedido do amigo é entregue. Mostra quantos amigos já compraram.
// =====================================================================
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import LayoutDaLoja from "@/components/LayoutDaLoja";
import PainelIndicacao from "@/components/PainelIndicacao";
import { carregarLoja, extrasDaLoja, paginasDaLoja } from "@/lib/paginaLoja";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: "🤝 Indique e ganhe", description: "Indique amigos e ganhe cashback a cada compra deles." };

export default function PaginaIndique({ params }: Props) {
  return <Suspense fallback={null}><Conteudo params={params} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { loja, menu, cor } = await carregarLoja(slug);
  const [extras, paginas] = await Promise.all([extrasDaLoja(loja.id), paginasDaLoja(loja.id)]);
  if (!paginas.indique.ativo) notFound();
  return (
    <LayoutDaLoja loja={loja} menu={menu}>
      <PainelIndicacao slug={slug} nome={loja.nome} cor={cor}
        indicadoPct={extras?.indicado_pct ?? null} ganhoPct={extras?.cashback_indicacao_pct ?? 0} cashbackPct={extras?.cashback_pct ?? 0} premioAntigo={loja.indicacao_pct ?? null} titulo={paginas.indique.titulo} texto={paginas.indique.texto} />
    </LayoutDaLoja>
  );
}
