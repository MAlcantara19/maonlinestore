"use client";
// =====================================================================
// 📸 Formulário de ORÇAMENTO POR FOTO / ARQUIVO 3D (STL)
// - Fotos: diminuídas no celular e enviadas para a pasta "publico/".
// - STL: lido aqui mesmo (tamanho e peso estimado) e enviado junto.
// - Cria o orçamento no painel e abre o WhatsApp com tudo pronto.
// Se o envio de arquivo falhar (SQL 36 não rodado), segue sem o link e
// pede para o cliente mandar pelo WhatsApp.
// =====================================================================
import { useEffect, useState } from "react";
import { supabaseNavegador } from "@/lib/supabase-navegador";
import { enviarArquivo } from "@/lib/upload";
import { lerStl, type InfoStl } from "@/lib/stl";
import { linkWhatsApp } from "@/lib/whatsapp";

const LIMITE_STL_MB = 25;
const CORES = ["Tanto faz", "Branco", "Preto", "Cinza", "Vermelho", "Azul", "Verde", "Amarelo", "Rosa", "Roxo", "Laranja", "Dourado", "Prata", "Colorido (várias)"];

export default function FormOrcamento({ lojaId, slug, nomeLoja, whatsapp, cor, titulo, texto }: { lojaId: string; slug: string; nomeLoja: string; whatsapp: string; cor: string; titulo?: string; texto?: string }) {
  const [fotos, setFotos] = useState<File[]>([]);
  const [stl, setStl] = useState<File | null>(null);
  const [info, setInfo] = useState<InfoStl | null>(null);
  const [erroStl, setErroStl] = useState("");
  const [descricao, setDescricao] = useState("");
  const [tamanho, setTamanho] = useState("");
  const [corPeca, setCorPeca] = useState(CORES[0]);
  const [qtd, setQtd] = useState(1);
  const [nome, setNome] = useState("");
  const [fone, setFone] = useState("");
  useEffect(() => { try { setFone(localStorage.getItem("meu-whatsapp") ?? ""); } catch {} }, []);
  const [prazo, setPrazo] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "ok">("");
  const [erro, setErro] = useState("");
  const [codigo, setCodigo] = useState("");
  const [linkZap, setLinkZap] = useState("");

  async function escolherStl(f: File | null) {
    setStl(null); setInfo(null); setErroStl("");
    if (!f) return;
    if (f.size > LIMITE_STL_MB * 1024 * 1024) { setErroStl(`O arquivo passa de ${LIMITE_STL_MB} MB. Mande pelo WhatsApp ou um link (Drive, MakerWorld...).`); return; }
    setStl(f);
    if (f.name.toLowerCase().endsWith(".stl")) {
      try { setInfo(lerStl(await f.arrayBuffer())); } catch (e) { setErroStl((e as Error).message); }
    }
  }

  async function enviarStl(f: File): Promise<string | null> {
    try {
      const sb = supabaseNavegador();
      const ext = f.name.split(".").pop()?.toLowerCase() || "stl";
      const caminho = `publico/${slug}/arquivos/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from("produtos").upload(caminho, f, { contentType: "application/octet-stream" });
      if (error) return null;
      return sb.storage.from("produtos").getPublicUrl(caminho).data.publicUrl;
    } catch { return null; }
  }

  async function enviar() {
    setErro("");
    if (!fotos.length && !stl && descricao.trim().length < 5) { setErro("Mande uma foto, um arquivo ou descreva o que você quer 🙂"); return; }
    if (fone.replace(/\D/g, "").length < 10) { setErro("Coloque seu WhatsApp com DDD para a gente responder."); return; }
    setEstado("enviando");
    try { localStorage.setItem("meu-whatsapp", fone); } catch {}
    const urls: string[] = [];
    for (const f of fotos.slice(0, 4)) { try { urls.push((await enviarArquivo(f, `publico/${slug}/orcamentos`)).url); } catch {} }
    const urlStl = stl ? await enviarStl(stl) : null;
    const faltouArquivo = (fotos.length > 0 && urls.length < Math.min(fotos.length, 4)) || (stl && !urlStl);
    const medidas = info ? `${info.x} × ${info.y} × ${info.z} mm (~${info.pesoG} g)` : "";
    const obs = [
      descricao.trim(),
      tamanho && `Tamanho desejado: ${tamanho}`,
      corPeca !== "Tanto faz" && `Cor: ${corPeca}`,
      prazo && `Para quando: ${prazo}`,
      stl && `Arquivo 3D: ${stl.name}${medidas ? ` — ${medidas}` : ""}`,
      urlStl && `Baixar arquivo: ${urlStl}`,
      urls.length > 1 && `Fotos: ${urls.join(" ")}`,
    ].filter(Boolean).join(" · ");

    let cod = "";
    try {
      const { data, error } = await supabaseNavegador().rpc("criar_pedido", {
        p_loja: lojaId, p_tipo: "orcamento", p_nome: nome || null,
        p_itens: [{ nome: stl ? "🧊 Orçamento por arquivo 3D" : "📸 Orçamento por foto", quantidade: qtd, preco: 0, observacao: obs, foto: urls[0] ?? null, produto_id: null, variacao_id: null }],
        p_total: 0, p_desconto: 0, p_cupom: null, p_data: null, p_urgente: false, p_telefone: fone, p_indicado_por: null,
      });
      if (error) throw error;
      cod = String(data ?? "");
    } catch (e) {
      setErro((e as Error).message || "Não deu para registrar, mas você pode mandar pelo WhatsApp."); 
    }
    const linhas = [
      `Olá, ${nomeLoja}! Quero um *orçamento* 😊`,
      cod && `Código: *${cod}*`,
      nome && `Nome: ${nome}`,
      `Quantidade: ${qtd}`,
      descricao.trim() && `O que eu quero: ${descricao.trim()}`,
      tamanho && `Tamanho: ${tamanho}`,
      corPeca !== "Tanto faz" && `Cor: ${corPeca}`,
      prazo && `Para quando: ${prazo}`,
      stl && `Arquivo 3D: ${stl.name}${medidas ? ` (${medidas})` : ""}`,
      urlStl && `Link do arquivo: ${urlStl}`,
      urls.length > 0 && `Fotos: ${urls.join("\n")}`,
      faltouArquivo && "⚠️ Vou mandar a foto/arquivo aqui na conversa.",
      cod && `Acompanhar: ${window.location.origin}/pedido/${cod}`,
    ].filter(Boolean).join("\n");
    const l = linkWhatsApp(whatsapp, linhas);
    setCodigo(cod); setLinkZap(l); setEstado("ok");
    window.open(l, "_blank");
  }

  if (estado === "ok") return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 text-center shadow-sm">
      <p className="text-5xl">📨</p>
      <h1 className="mt-2 text-2xl font-bold">Pedido de orçamento enviado!</h1>
      {codigo && <p className="mt-1">Código: <b>{codigo}</b></p>}
      <p className="mt-2 opacity-70">Se o WhatsApp não abriu, toque abaixo. A gente responde com o valor e o prazo 💜</p>
      <a href={linkZap} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white">Abrir WhatsApp</a>
    </div>
  );

  const campo = "mt-1 w-full rounded-xl border px-3 py-2.5";
  return (
    <div className="py-4 text-stone-900">
      <section className="rounded-3xl p-6 text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${cor}, #0ea5e9)` }}>
        <h1 className="text-3xl font-extrabold">{titulo || "📸 Orçamento por foto ou arquivo 3D"}</h1>
        <p className="mt-1 max-w-xl opacity-95">{texto || "Viu algo no Pinterest, no Instagram ou tem o arquivo STL? Manda aqui que a gente imprime para você."}</p>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className="space-y-3 rounded-3xl bg-white p-5 shadow-sm">
          <label className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed p-4 text-center" style={{ borderColor: `${cor}66` }}>
            <span className="text-4xl">📷</span>
            <b>Fotos ou prints do que você quer</b>
            <span className="text-xs opacity-60">até 4 fotos</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => setFotos(Array.from(e.target.files ?? []).slice(0, 4))} />
          </label>
          {fotos.length > 0 && (
            <div className="flex gap-2 overflow-x-auto">
              {fotos.map((f, i) => <img key={i} src={URL.createObjectURL(f)} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />)}
            </div>
          )}
          <label className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed p-4 text-center" style={{ borderColor: `${cor}66` }}>
            <span className="text-4xl">🧊</span>
            <b>{stl ? stl.name : "Tem o arquivo 3D? (STL, 3MF, OBJ)"}</b>
            <span className="text-xs opacity-60">opcional · até {LIMITE_STL_MB} MB</span>
            <input type="file" accept=".stl,.3mf,.obj,.step,.stp" className="hidden" onChange={(e) => escolherStl(e.target.files?.[0] ?? null)} />
          </label>
          {erroStl && <p className="text-sm text-red-600">{erroStl}</p>}
          {info && (
            <div className="rounded-2xl bg-stone-50 p-3 text-sm">
              <b>📏 Medidas do arquivo:</b> {info.x} × {info.y} × {info.z} mm<br />
              <b>⚖️ Material estimado:</b> ~{info.pesoG} g de PLA
              <p className="mt-1 text-xs opacity-60">Estimativa automática — o valor final a gente confirma no WhatsApp.</p>
            </div>
          )}
        </section>

        <section className="space-y-3 rounded-3xl bg-white p-5 shadow-sm">
          <label className="block text-sm font-semibold">O que você quer?
            <textarea rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Ex.: chaveiro com o nome Ana, igual à foto, em rosa" className={campo} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-sm font-semibold">Tamanho aproximado
              <input value={tamanho} onChange={(e) => setTamanho(e.target.value)} placeholder="Ex.: 10 cm de altura" className={campo} />
            </label>
            <label className="block text-sm font-semibold">Quantidade
              <input type="number" min={1} value={qtd} onChange={(e) => setQtd(Math.max(1, Number(e.target.value) || 1))} className={campo} />
            </label>
            <label className="block text-sm font-semibold">Cor
              <select value={corPeca} onChange={(e) => setCorPeca(e.target.value)} className={campo}>{CORES.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <label className="block text-sm font-semibold">Para quando?
              <input value={prazo} onChange={(e) => setPrazo(e.target.value)} placeholder="Ex.: até 20/12" className={campo} />
            </label>
            <label className="block text-sm font-semibold">Seu nome
              <input value={nome} onChange={(e) => setNome(e.target.value)} className={campo} />
            </label>
            <label className="block text-sm font-semibold">WhatsApp
              <input type="tel" value={fone} onChange={(e) => setFone(e.target.value)} placeholder="(24) 9...." className={campo} />
            </label>
          </div>
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <button type="button" onClick={enviar} disabled={estado === "enviando"} className="w-full rounded-2xl p-3.5 text-lg font-bold text-white disabled:opacity-60" style={{ background: cor }}>
            {estado === "enviando" ? "Enviando fotos..." : "Pedir orçamento no WhatsApp"}
          </button>
          <p className="text-center text-xs opacity-60">Sem compromisso. Respondemos com valor e prazo.</p>
        </section>
      </div>
    </div>
  );
}
