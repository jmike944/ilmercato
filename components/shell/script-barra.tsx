"use client";

import { SCRIPT_BARRA } from "@/lib/barra";

/**
 * Pone el menú lateral plegado antes de pintar, si así lo dejó la persona.
 * En el cliente el script va como texto: React no lo vuelve a ejecutar.
 */
export function ScriptBarra() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT_BARRA }}
    />
  );
}
