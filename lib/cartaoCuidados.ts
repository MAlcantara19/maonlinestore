// =====================================================================
// 🧸 CARTÃO DE CUIDADOS + QR "MONTE OUTRO" (vai no pacote do clicker)
// Folha 10 × 15 cm com: cuidados e idade, o que veio no pedido (para
// conferir as peças) e um QR Code que leva para o montador.
// =====================================================================
import QRCode from "qrcode";
import { supabaseNavegador } from "@/lib/supabase-navegador";

const escapar = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// Pedido tem clicker montado?
export const temClicker = (itens: { nome?: string | null }[] | null | undefined) => (itens ?? []).some((i) => /🖐️|clicker/i.test(i.nome ?? ""));

export async function imprimirCuidados(pedido: { codigo: string; itens: { nome?: string | null; quantidade?: number | null; observacao?: string | null }[] }, loja: { slug: string; nome: string; cor: string }) {
  const w = window.open("", "_blank", "width=600,height=820");
  if (!w) return alert("Libere as janelas (pop-ups) deste site para imprimir.");
  const { data } = await supabaseNavegador().from("lojas").select("montador, instagram").eq("slug", loja.slug).maybeSingle();
  const m = (data?.montador ?? {}) as { marca?: string; cuidados?: string; aviso?: string; cupomVolta?: string };
  const link = `${window.location.origin}/${loja.slug}/clickers`;
  const qr = await QRCode.toDataURL(link, { margin: 1, width: 300 });
  const itens = pedido.itens.filter((i) => /🖐️|clicker/i.test(i.nome ?? ""));
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Cuidados · #${escapar(pedido.codigo)}</title>
<style>
  @page { size: 100mm 150mm; margin: 0; }
  html, body { margin: 0; font-family: system-ui, sans-serif; color: #2b2340; }
  .folha { box-sizing: border-box; width: 100mm; height: 150mm; padding: 7mm; display: flex; flex-direction: column; gap: 3mm; border: 1.2mm solid ${loja.cor}; border-radius: 5mm; }
  h1 { margin: 0; font-size: 6.5mm; color: ${loja.cor}; } h2 { margin: 0; font-size: 3.6mm; text-transform: uppercase; letter-spacing: .4mm; color: ${loja.cor}; }
  p, li { font-size: 3.2mm; line-height: 1.35; margin: 0; } ul { margin: 0; padding-left: 4mm; }
  .aviso { background: #fff4d6; border-radius: 2mm; padding: 2mm; font-weight: 700; font-size: 3mm; }
  .qr { margin-top: auto; display: flex; gap: 3mm; align-items: center; } .qr img { width: 26mm; height: 26mm; }
  .dica { font: 13px system-ui; color: #666; text-align: center; margin: 8px; } @media print { .dica { display: none; } }
</style></head><body>
<p class="dica">🖨️ Papel 10×15 cm (ou A6) · desmarque “Cabeçalhos e rodapés”.</p>
<div class="folha">
  <h1>${escapar(m.marca || loja.nome)} 💜</h1>
  <p>Pedido <b>#${escapar(pedido.codigo)}</b> — confira as peças:</p>
  <ul>${itens.map((i) => `<li><b>${i.quantidade ?? 1}x ${escapar((i.nome ?? "").replace(/^🖐️\s*/, ""))}</b>${i.observacao ? `<br><span style="opacity:.75">${escapar(i.observacao).slice(0, 260)}</span>` : ""}</li>`).join("")}</ul>
  <h2>🧸 Cuidados</h2>
  <p>${escapar(m.cuidados || "Não deixe no sol forte. Limpe com pano úmido.")}</p>
  <p class="aviso">⚠️ ${escapar(m.aviso || "Contém peças pequenas. Não indicado para menores de 3 anos.")}</p>
  ${m.cupomVolta ? `<p style="border:0.5mm dashed ${loja.cor};border-radius:2mm;padding:2mm;text-align:center">🎟️ Na próxima compra use o cupom <b style="font-size:4mm;color:${loja.cor}">${escapar(m.cupomVolta)}</b></p>` : ""}
  <div class="qr"><img src="${qr}" alt=""><p><b>Gostou? Monte outro!</b><br>Aponte a câmera ou acesse<br>${escapar(link.replace(/^https?:\/\//, ""))}${data?.instagram ? `<br>@${escapar(String(data.instagram).replace(/^@/, ""))}` : ""}</p></div>
</div></body></html>`);
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 700);
}
