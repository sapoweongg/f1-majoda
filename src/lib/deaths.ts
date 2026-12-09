import deaths from "@/data/deaths.json";

/**
 * Fecha de fallecimiento de un piloto ("AAAA-MM-DD", o "AAAA" si solo se conoce el año), de Wikidata
 * (scripts/build-deaths.mjs). Jolpica no la tiene.
 */
export function deathDate(driverId: string): string | undefined {
  return (deaths as Record<string, string>)[driverId];
}
