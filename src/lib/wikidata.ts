import deaths from "@/data/deaths.json";
import wikiLinks from "@/data/wiki-links.json";

// Datos de los pilotos que Jolpica no tiene o tiene mal, generados con scripts/build-wikidata.mjs.

/** Fecha de fallecimiento de un piloto ("AAAA-MM-DD", o "AAAA" si solo se conoce el año), de Wikidata. */
export function deathDate(driverId: string): string | undefined {
  return (deaths as Record<string, string>)[driverId];
}

/**
 * Artículo de Wikipedia de un piloto. Jolpica enlaza a una página de desambiguación en 26 pilotos
 * antiguos ("Jean Lucas may refer to…"); para ellos se usa el artículo correcto.
 */
export function driverWikiUrl(d: { driverId: string; url?: string }): string | undefined {
  return (wikiLinks as Record<string, string>)[d.driverId] ?? d.url;
}
