import { USE_MOCKS } from "@/lib/modo";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const CHAVE = "freelai-api-acordada-em";
const INTERVALO_MS = 5 * 60 * 1000;

/**
 * Chama o /health da API uma vez por sessao (no maximo a cada 5 minutos). No plano gratuito do
 * Render a API dorme sem uso; a chamada ao abrir o site comeca a acorda-la enquanto a pessoa le a
 * pagina, em vez de so no primeiro login. Falhas sao ignoradas.
 */
export function acordarApi(): void {
  if (USE_MOCKS || typeof window === "undefined") return;
  try {
    const ultima = Number(sessionStorage.getItem(CHAVE) ?? 0);
    if (Date.now() - ultima < INTERVALO_MS) return;
    sessionStorage.setItem(CHAVE, String(Date.now()));
  } catch {
    // sessionStorage indisponivel: segue sem controle de frequencia
  }
  void fetch(`${BASE_URL}/health`, { cache: "no-store" }).catch(() => undefined);
}
