// =====================================================================
// 🛠️ COMO É FEITO — agora fica junto com "Sobre nós" (att 40).
// Quem abrir o link antigo /vitraforma/como-e-feito vai para
// /vitraforma/sobre, direto na parte do passo a passo.
// =====================================================================
import { Suspense } from "react";
import { connection } from "next/server";
import { permanentRedirect } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export default function PaginaComoEFeito({ params }: Props) {
  return <Suspense fallback={null}><Redirecionar params={params} /></Suspense>;
}

async function Redirecionar({ params }: Props) {
  await connection();
  const { slug } = await params;
  permanentRedirect(`/${slug}/sobre#como-e-feito`);
  return null;
}
