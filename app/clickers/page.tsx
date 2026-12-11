// =====================================================================
// Atalho curtinho para divulgar: maonlinestore.vercel.app/clickers
// leva direto para o montador da VitraForma.
// =====================================================================
import { redirect } from "next/navigation";

export default function AtalhoClickers() {
  redirect("/vitraforma/clickers");
}
