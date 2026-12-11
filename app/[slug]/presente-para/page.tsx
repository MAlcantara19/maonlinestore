// =====================================================================
// 🎁 PRESENTE PARA... (endereço: /vitraforma/presente-para)
// A lista de públicos; cada um tem página própria (boa para o Google e
// para divulgar: "Presente para mãe", "Presente para gamer"...).
// =====================================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import LayoutDaLoja from "@/components/LayoutDaLoja";
import { carregarLoja } from "@/lib/paginaLoja";
import { PUBLICOS } from "@/lib/presentePara";

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: "🎁 Ideias de presente para cada pessoa" };

export default function PaginaPresentePara({ params }: Props) {
  return <Suspense fallback={null}><Conteudo params={params} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { loja, menu, cor } = await carregarLoja(slug);
  return (
    <LayoutDaLoja loja={loja} menu={menu}>
      <h1 className="mt-2 text-3xl font-extrabold" style={{ color: cor }}>🎁 Presente para quem?</h1>
      <p className="mt-1 opacity-70">Escolha para quem é o presente e veja as ideias da {loja.nome}.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PUBLICOS.map((p) => (
          <Link key={p.id} href={`/${slug}/presente-para/${p.id}`} className="rounded-3xl border-2 p-4 transition-transform hover:-translate-y-0.5" style={{ borderColor: `${cor}33`, background: `${cor}08` }}>
            <span className="text-4xl">{p.emoji}</span>
            <b className="mt-1 block">{p.nome}</b>
            <span className="text-xs opacity-70">{p.frase}</span>
          </Link>
        ))}
      </div>
    </LayoutDaLoja>
  );
}
