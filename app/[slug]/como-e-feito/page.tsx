// =====================================================================
// 🛠️ COMO É FEITO (endereço: /vitraforma/como-e-feito)
// Mostra o processo da impressão 3D — passa confiança e justifica preço.
// Textos genéricos de impressão 3D: dá para trocar aqui embaixo.
// =====================================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import LayoutDaLoja from "@/components/LayoutDaLoja";
import { carregarLoja } from "@/lib/paginaLoja";

type Props = { params: Promise<{ slug: string }> };
export const metadata: Metadata = { title: "🛠️ Como é feito", description: "Do arquivo 3D até a sua casa: veja como cada peça é feita, camada por camada." };

const ETAPAS = [
  { e: "💡", t: "1. A ideia", d: "Você escolhe um modelo da loja, manda uma foto/print do que quer ou o seu próprio arquivo 3D." },
  { e: "🖥️", t: "2. O modelo 3D", d: "Preparamos o arquivo no computador: tamanho, nome personalizado, encaixes e a melhor posição para imprimir." },
  { e: "🧵", t: "3. Escolha do material", d: "Usamos PLA, um plástico de origem vegetal (milho/cana), resistente e com cores vivas." },
  { e: "🖨️", t: "4. Impressão camada por camada", d: "A impressora derrete o filamento e desenha a peça em camadas finíssimas (0,2 mm). Uma peça pode levar de 30 minutos a muitas horas." },
  { e: "✂️", t: "5. Acabamento", d: "Tiramos suportes, conferimos encaixes, lixamos quando precisa e montamos as partes." },
  { e: "🔍", t: "6. Conferência", d: "Cada peça é testada e conferida antes de ir para a embalagem." },
  { e: "🎁", t: "7. Embalagem com carinho", d: "Embalamos com cuidado, com cartão de cuidados e um mimo quando dá 💜" },
  { e: "🚚", t: "8. Até você", d: "Retirada ou entrega — e você acompanha o andamento pelo link do pedido." },
];
const DUVIDAS = [
  { p: "Por que as peças têm linhas finas?", r: "São as camadas da impressão 3D — é a \"digital\" de uma peça feita assim, e não um defeito." },
  { p: "É resistente?", r: "Sim, para uso normal. Evite deixar no sol forte ou dentro do carro quente (o PLA amolece acima de ~55 °C)." },
  { p: "Posso pedir em outra cor ou tamanho?", r: "Na maioria das peças sim! Fale com a gente ou peça um orçamento." },
  { p: "Quanto tempo demora?", r: "Depende da peça e da fila de produção. O prazo aparece no produto e confirmamos no WhatsApp." },
];

export default function PaginaComoEFeito({ params }: Props) {
  return <Suspense fallback={null}><Conteudo params={params} /></Suspense>;
}

async function Conteudo({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { loja, menu, cor } = await carregarLoja(slug);
  return (
    <LayoutDaLoja loja={loja} menu={menu}>
      <section className="mt-2 rounded-3xl p-6 text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${cor}, #0f172a)` }}>
        <h1 className="text-3xl font-extrabold">🛠️ Como é feito</h1>
        <p className="mt-1 max-w-xl opacity-90">Cada peça da {loja.nome} nasce de um fio de plástico, camada por camada. Veja o caminho até chegar em você.</p>
      </section>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2">
        {ETAPAS.map((x) => (
          <li key={x.t} className="flex gap-3 rounded-3xl bg-white p-4 text-stone-900 shadow-sm">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl" style={{ background: `${cor}18` }}>{x.e}</span>
            <div><b>{x.t}</b><p className="text-sm opacity-75">{x.d}</p></div>
          </li>
        ))}
      </ol>
      <section className="mt-6 rounded-3xl bg-white p-5 text-stone-900 shadow-sm">
        <h2 className="text-xl font-bold">Dúvidas comuns</h2>
        {DUVIDAS.map((d) => (
          <details key={d.p} className="border-b py-3 last:border-0">
            <summary className="cursor-pointer font-semibold">{d.p}</summary>
            <p className="mt-1 text-sm opacity-75">{d.r}</p>
          </details>
        ))}
      </section>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href={`/${slug}/orcamento`} className="rounded-full px-5 py-3 font-semibold text-white" style={{ background: cor }}>📸 Pedir orçamento por foto</Link>
        <Link href={`/${slug}`} className="rounded-full border px-5 py-3 font-semibold">Ver produtos</Link>
      </div>
    </LayoutDaLoja>
  );
}
