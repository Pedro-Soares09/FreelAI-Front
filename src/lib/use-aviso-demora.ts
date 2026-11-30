import { useEffect, useState } from "react";

/** Vira verdadeiro quando um envio passa de `limiteMs` sem terminar (API acordando). */
export function useAvisoDemora(enviando: boolean, limiteMs = 6000): boolean {
  const [demorando, setDemorando] = useState(false);
  useEffect(() => {
    if (!enviando) {
      setDemorando(false);
      return;
    }
    const timer = setTimeout(() => setDemorando(true), limiteMs);
    return () => clearTimeout(timer);
  }, [enviando, limiteMs]);
  return demorando;
}
