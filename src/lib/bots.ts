/**
 * Rastreadores que no traen visitas y gastan CPU. `meta-externalagent` (IA de Meta) hizo ~35.000
 * peticiones diarias en diciembre de 2026 y dejó la web pausada en Vercel.
 *
 * No incluir `facebookexternalhit`: es el que genera la vista previa de los enlaces en WhatsApp.
 */
export const BLOCKED_BOTS = ["meta-externalagent", "meta-externalfetcher"];

export function isBlockedBot(userAgent: string | null | undefined): boolean {
  const ua = userAgent?.toLowerCase() ?? "";
  return BLOCKED_BOTS.some((bot) => ua.includes(bot));
}
