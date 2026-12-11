"use client";
// =====================================================================
// 🤝 Página "Indique e ganhe" do cliente: link próprio, QR, botões de
// compartilhar, quantos amigos compraram e o saldo de cashback.
// =====================================================================
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { formatarPreco } from "@/lib/formato";
import { linkWhatsApp } from "@/lib/whatsapp";

export default function PainelIndicacao({ slug, nome, cor, indicadoPct, ganhoPct, cashbackPct, premioAntigo, titulo, texto: fraseExtra }: {
  slug: string; nome: string; cor: string; indicadoPct: number | null; ganhoPct: number; cashbackPct: number; premioAntigo: number | null; titulo?: string; texto?: string;
}) {
  const [fone, setFone] = useState("");
  const [qr, setQr] = useState<string | null>(null);
  const [dados, setDados] = useState<{ amigos: number; entregues: number; ganho: number; saldo: number } | null>(null);
  const [copiado, setCopiado] = useState(false);
  const digitos = fone.replace(/\D/g, "");
  const valido = digitos.length >= 10;
  const link = valido && typeof window !== "undefined" ? `${window.location.origin}/${slug}?indicacao=${digitos.slice(-9)}` : "";

  useEffect(() => { try { setFone(localStorage.getItem("meu-whatsapp") ?? ""); } catch {} }, []);
  useEffect(() => {
    if (!valido) { setQr(null); setDados(null); return; }
    try { localStorage.setItem("meu-whatsapp", fone); } catch {}
    QRCode.toDataURL(link, { margin: 1, width: 320 }).then(setQr).catch(() => {});
    const sb = supabaseNavegador();
    Promise.all([
      sb.rpc("minhas_indicacoes", { p_slug: slug, p_telefone: digitos }),
      sb.rpc("saldo_cashback", { p_slug: slug, p_telefone: digitos }),
    ]).then(([a, s]) => {
      const r = (a.data as { amigos: number; entregues: number; ganho: number }[] | null)?.[0];
      setDados({ amigos: Number(r?.amigos ?? 0), entregues: Number(r?.entregues ?? 0), ganho: Number(r?.ganho ?? 0), saldo: Number(s.data ?? 0) });
    }, () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digitos]);

  const texto = `Oi! Olha que lojinha linda: ${nome} 💜 Comprando pelo meu link você ganha ${indicadoPct ? `${indicadoPct}% de desconto na primeira compra` : "um mimo"}: ${link}`;
  async function compartilhar() {
    if (navigator.share) await navigator.share({ text: texto }).catch(() => {});
    else window.open(linkWhatsApp("", texto), "_blank");
  }

  return (
    <div className="py-4 text-stone-900">
      <section className="rounded-3xl p-6 text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${cor}, #ec4899)` }}>
        <h1 className="text-3xl font-extrabold">{titulo || "🤝 Indique e ganhe"}</h1>
        {fraseExtra && <p className="mt-1 max-w-xl font-semibold opacity-95">{fraseExtra}</p>}
        <p className="mt-1 max-w-xl opacity-95">Mande seu link para os amigos. {indicadoPct ? <>Eles ganham <b>{indicadoPct}% off</b> na primeira compra</> : "Eles conhecem a loja"}{ganhoPct > 0 ? <> e você ganha <b>{ganhoPct}% de cashback</b> de cada compra deles!</> : premioAntigo ? <> e você ganha <b>{premioAntigo}% de desconto</b> na próxima compra!</> : "."}</p>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <label className="block font-semibold">Seu WhatsApp
            <input type="tel" inputMode="tel" value={fone} onChange={(e) => setFone(e.target.value)} placeholder="(24) 99999-9999" className="mt-1 w-full rounded-xl border px-3 py-2.5 text-lg" />
          </label>
          <p className="mt-1 text-xs opacity-60">É ele que identifica você (o link mostra só os últimos números).</p>
          {valido && (
            <>
              <p className="mt-4 text-sm font-semibold">Seu link:</p>
              <div className="mt-1 break-all rounded-xl bg-stone-100 p-3 font-mono text-sm">{link}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={compartilhar} className="rounded-full bg-[#25D366] px-4 py-2 font-semibold text-white">📲 Enviar para amigos</button>
                <button type="button" onClick={() => { navigator.clipboard.writeText(link).catch(() => {}); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }} className="rounded-full border px-4 py-2 font-semibold">{copiado ? "✓ Copiado!" : "🔗 Copiar link"}</button>
              </div>
            </>
          )}
        </section>

        <section className="rounded-3xl bg-white p-5 text-center shadow-sm">
          {qr ? <img src={qr} alt="QR Code do seu link" className="mx-auto h-44 w-44" /> : <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-2xl bg-stone-100 text-sm opacity-60">Seu QR Code aparece aqui</div>}
          <p className="mt-1 text-xs opacity-60">Mostre o QR para o amigo apontar a câmera</p>
          {dados && (
            <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
              <div className="rounded-2xl bg-stone-50 p-2"><b className="block text-2xl" style={{ color: cor }}>{dados.amigos}</b>amigos compraram</div>
              <div className="rounded-2xl bg-stone-50 p-2"><b className="block text-2xl" style={{ color: cor }}>{formatarPreco(dados.ganho)}</b>ganhos por indicar</div>
              <div className="rounded-2xl bg-green-50 p-2"><b className="block text-2xl text-green-700">{formatarPreco(dados.saldo)}</b>seu saldo</div>
            </div>
          )}
        </section>
      </div>

      <section className="mt-4 rounded-3xl bg-white p-5 text-sm shadow-sm">
        <h2 className="font-bold">Como funciona</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Você manda o seu link (ou QR) para os amigos.</li>
          <li>O amigo compra pelo link{indicadoPct ? ` e ganha ${indicadoPct}% de desconto na primeira compra` : ""}.</li>
          <li>Quando o pedido dele é entregue, {ganhoPct > 0 ? `você ganha ${ganhoPct}% do valor em cashback` : "você ganha o seu prêmio"}.</li>
          <li>O saldo fica guardado no seu WhatsApp e aparece na sacola para usar quando quiser{cashbackPct > 0 ? ` — e toda compra sua também devolve ${cashbackPct}%` : ""}.</li>
        </ol>
      </section>
    </div>
  );
}
