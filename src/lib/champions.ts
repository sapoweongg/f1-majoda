import "server-only";
import data from "@/data/champions.json";
import {
  getConstructorStandings,
  getCurrentSeason,
  getDriverStandings,
  getSchedule,
  type ConstructorStanding,
  type DriverStanding,
} from "./api/jolpica";
import { safe } from "./safe";

export type Champion = {
  season: number;
  driver: {
    driverId: string;
    givenName: string;
    familyName: string;
    nationality: string;
    code: string | null;
    url: string;
    constructorId: string;
    constructorName: string;
    points: number;
    wins: number;
  } | null;
  constructor: { constructorId: string; name: string; nationality: string; points: number; wins: number } | null;
};

/** Campeones de 1950 a la última temporada del archivo (scripts/build-champions.mjs o add-season.mjs). */
export const STATIC_CHAMPIONS = data as Champion[];
export const CHAMPIONS_THROUGH = STATIC_CHAMPIONS.at(-1)?.season ?? 2025;

/** Una temporada terminó cuando su clasificación ya incluye la última carrera del calendario. */
export function seasonFinished(scheduleLength: number, standingsRound: number): boolean {
  return scheduleLength > 0 && standingsRound >= scheduleLength;
}

export async function isSeasonFinished(season: number): Promise<boolean> {
  const [schedule, ds] = await Promise.all([safe(getSchedule(season), []), safe(getDriverStandings(season), { round: 0, standings: [] })]);
  return seasonFinished(schedule.length, ds.round);
}

/** Fila de campeones a partir de las clasificaciones de una temporada (el líder, si aún no terminó). */
export function championRow(season: number, d?: DriverStanding, c?: ConstructorStanding): Champion {
  return {
    season,
    driver: d
      ? {
          driverId: d.Driver.driverId,
          givenName: d.Driver.givenName,
          familyName: d.Driver.familyName,
          nationality: d.Driver.nationality ?? "",
          code: d.Driver.code ?? null,
          url: d.Driver.url ?? "",
          constructorId: d.Constructors.at(-1)?.constructorId ?? "",
          constructorName: d.Constructors.at(-1)?.name ?? "",
          points: Number(d.points),
          wins: Number(d.wins),
        }
      : null,
    constructor: c
      ? {
          constructorId: c.Constructor.constructorId,
          name: c.Constructor.name,
          nationality: c.Constructor.nationality ?? "",
          points: Number(c.points),
          wins: Number(c.wins),
        }
      : null,
  };
}

/**
 * Temporadas posteriores al archivo, con su líder y si ya terminaron. Así un campeón aparece en toda
 * la web en cuanto acaba la temporada, aunque todavía no se hayan regenerado los archivos.
 */
export async function getRecentSeasons(): Promise<(Champion & { finished: boolean })[]> {
  const current = await safe(getCurrentSeason(), new Date().getUTCFullYear());
  const seasons = Array.from({ length: Math.max(0, current - CHAMPIONS_THROUGH) }, (_, i) => CHAMPIONS_THROUGH + 1 + i);
  const rows = await Promise.all(
    seasons.map(async (season) => {
      const [schedule, ds, cs] = await Promise.all([
        safe(getSchedule(season), []),
        safe(getDriverStandings(season), { round: 0, standings: [] }),
        safe(getConstructorStandings(season), { round: 0, standings: [] }),
      ]);
      if (!ds.standings[0]) return null;
      return { ...championRow(season, ds.standings[0], cs.standings[0]), finished: seasonFinished(schedule.length, ds.round) };
    }),
  );
  return rows.filter((r) => r !== null);
}

/** Todos los campeones de temporadas terminadas: el archivo más las que aún no están en él. */
export async function getChampions(): Promise<Champion[]> {
  const recent = await getRecentSeasons();
  return [...STATIC_CHAMPIONS, ...recent.filter((r) => r.finished)];
}
