/** Aviso mostrado quando o servidor demora a responder (plano gratuito: a API pode estar acordando). */
export function AvisoDemora() {
  return (
    <p role="status" className="rounded-lg border border-borda bg-surface-2 px-3 py-2 text-sm text-muted">
      O servidor está acordando. Na primeira vez isso pode levar até 1 minuto; não precisa enviar de novo.
    </p>
  );
}
