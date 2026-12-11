// =====================================================================
// 📸 ORÇAMENTO POR FOTO OU ARQUIVO 3D (endereço: /vitraforma/orcamento)
// O cliente manda foto/print do que quer (ou o arquivo STL), diz o tamanho,
// a cor e a quantidade. Vira um ORÇAMENTO no painel e abre o WhatsApp.
// =====================================================================
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import LayoutDaLoja from "@/components/LayoutDaLoja";
import FormOrcamento from "@/components/FormOrcamento";
import { carregarLoja, paginasDaLoja } from "@/lib/paginaLoja";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: "📸 Orçamento por foto ou arquivo 3D", description: "Mande a foto do que você quer (ou o arquivo STL) e receba o orçamento pelo WhatsApp." };

export default function PaginaOrcamento({ params }: Props) {
  return <Suspense fallback={null}><Conteudo params={params} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { loja, menu, cor } = await carregarLoja(slug);
  const pg = (await paginasDaLoja(loja.id)).orcamento;
  if (!pg.ativo) notFound();
  return (
    <LayoutDaLoja loja={loja} menu={menu}>
      <FormOrcamento lojaId={loja.id} slug={slug} nomeLoja={loja.nome} whatsapp={loja.whatsapp ?? ""} cor={cor} titulo={pg.titulo} texto={pg.texto} />
    </LayoutDaLoja>
  );
}
