// Añade una temporada TERMINADA a los archivos de src/data (champions, drivers, standings, teams y
// races) sin regenerarlos desde 1950: son unas 6 peticiones en lugar de ~550 (Jolpica permite 500/h).
// Da el mismo resultado que los scripts build-*.mjs con ese año. Si la temporada no ha terminado o ya
// está en los archivos, no toca nada.
// Uso: node scripts/add-season.mjs 2026
import { readFileSync, writeFileSync } from "node:fs";

const BASE = "https://api.jolpi.ca/ergast/f1";
// Jolpica responde 403 al User-Agent por defecto de Node ("node")
const HEADERS = { "user-agent": "F1Majoda/1.0 (sitio de fans sin fines comerciales)" };
const season = Number(process.argv[2]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!Number.isInteger(season) || season < 1950) {
  console.error("Uso: node scripts/add-season.mjs <temporada>");
  process.exit(1);
}

async function get(path) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`${BASE}${path}`, { headers: HEADERS });
    if (res.ok) {
      await sleep(450);
      return res.json();
    }
    if (res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status} en ${path}`);
    await sleep(3000 * (attempt + 1));
  }
  throw new Error(`fallo ${path}`);
}

/** Todas las páginas de una consulta. */
async function all(path, pick) {
  const rows = [];
  for (let offset = 0; ; offset += 100) {
    const data = await get(`${path}.json?limit=100&offset=${offset}`);
    rows.push(...pick(data.MRData));
    if (offset + 100 >= Number(data.MRData.total)) return rows;
  }
}

const read = (name) => JSON.parse(readFileSync(`src/data/${name}`, "utf8"));
const champions = read("champions.json");
const drivers = read("drivers.json");
const standings = read("standings.json");
const teams = read("teams.json");
const races = read("races.json");

const lastIn = [champions.at(-1).season, drivers.through, standings.through, teams.through, races.through];
if (lastIn.every((y) => y >= season)) {
  console.log(`${season} ya está en los archivos.`);
  process.exit(0);
}
if (!lastIn.every((y) => y === season - 1)) {
  console.error(`Los archivos no llegan todos a ${season - 1} (${lastIn.join(", ")}): regenera con los scripts build-*.mjs.`);
  process.exit(1);
}

// ---- Peticiones ----
const schedule = await all(`/${season}`, (m) => m.RaceTable.Races);
const driverRows = await all(`/${season}/driverstandings`, (m) => m.StandingsTable.StandingsLists[0]?.DriverStandings ?? []);
const standingsRound = Number((await get(`/${season}/driverstandings.json?limit=1`)).MRData.StandingsTable.StandingsLists[0]?.round ?? 0);
if (!schedule.length || standingsRound < schedule.length) {
  console.error(`La temporada ${season} no ha terminado (clasificación tras la ronda ${standingsRound} de ${schedule.length}).`);
  process.exit(1);
}
const teamRows = season >= 1958 ? await all(`/${season}/constructorstandings`, (m) => m.StandingsTable.StandingsLists[0]?.ConstructorStandings ?? []) : [];
const constructors = await all(`/${season}/constructors`, (m) => m.ConstructorTable.Constructors);
const winners = await all(`/${season}/results/1`, (m) => m.RaceTable.Races);

// ---- champions.json ----
const d1 = driverRows.find((s) => s.position === "1");
const c1 = teamRows.find((s) => s.position === "1");
champions.push({
  season,
  driver: d1 && {
    driverId: d1.Driver.driverId,
    givenName: d1.Driver.givenName,
    familyName: d1.Driver.familyName,
    nationality: d1.Driver.nationality,
    code: d1.Driver.code ?? null,
    url: d1.Driver.url,
    constructorId: d1.Constructors.at(-1)?.constructorId,
    constructorName: d1.Constructors.at(-1)?.name,
    points: Number(d1.points),
    wins: Number(d1.wins),
  },
  constructor: c1
    ? {
        constructorId: c1.Constructor.constructorId,
        name: c1.Constructor.name,
        nationality: c1.Constructor.nationality,
        points: Number(c1.points),
        wins: Number(c1.wins),
      }
    : null,
});

// ---- drivers.json (mismas reglas que build-drivers.mjs) ----
const byDriver = new Map(drivers.drivers.map((d) => [d.id, d]));
for (const s of driverRows) {
  const d = s.Driver;
  const e = byDriver.get(d.driverId) ?? {
    id: d.driverId,
    given: d.givenName,
    family: d.familyName,
    nationality: d.nationality,
    from: season,
    to: season,
    seasons: 0,
    wins: 0,
    titles: 0,
    best: 99,
  };
  e.to = season;
  e.seasons++;
  e.wins += Number(s.wins);
  const pos = Number(s.position);
  if (pos === 1) e.titles++;
  if (pos && pos < e.best) e.best = pos;
  byDriver.set(d.driverId, e);
}
drivers.through = season;
drivers.drivers = [...byDriver.values()].sort((a, b) => b.to - a.to || a.family.localeCompare(b.family));

// ---- standings.json ----
const addRows = (list, id, row) => {
  const entry = list.find(([x]) => x === id);
  if (entry) entry[1].push(row);
  else list.push([id, [row]]);
};
for (const s of driverRows) addRows(standings.drivers, s.Driver.driverId, [season, s.positionText, Number(s.points)]);
for (const s of teamRows) addRows(standings.teams, s.Constructor.constructorId, [season, s.positionText, Number(s.points), Number(s.wins)]);
standings.through = season;

// ---- teams.json (mismas reglas que build-teams.mjs) ----
const byTeam = new Map(teams.teams.map((t) => [t.id, t]));
for (const c of constructors) {
  const e = byTeam.get(c.constructorId) ?? {
    id: c.constructorId,
    name: c.name,
    nationality: c.nationality,
    from: season,
    to: season,
    years: [],
    wins: 0,
    titles: 0,
  };
  e.to = season;
  e.years.push(season);
  e.name = c.name;
  byTeam.set(c.constructorId, e);
}
for (const race of winners) {
  const id = race.Results?.[0]?.Constructor.constructorId;
  if (id && byTeam.has(id)) byTeam.get(id).wins++;
}
if (c1 && byTeam.has(c1.Constructor.constructorId)) byTeam.get(c1.Constructor.constructorId).titles++;
teams.through = season;
teams.teams = [...byTeam.values()].sort((a, b) => b.to - a.to || b.wins - a.wins);

// ---- races.json ----
for (const r of schedule) races.races.push([season, Number(r.round), r.raceName, r.Circuit.circuitId, r.Circuit.Location.country]);
races.races.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
races.through = season;

// ---- Guardar (mismo formato que los scripts build-*.mjs) ----
writeFileSync("src/data/champions.json", JSON.stringify(champions, null, 1));
writeFileSync("src/data/drivers.json", JSON.stringify(drivers));
writeFileSync("src/data/standings.json", JSON.stringify(standings));
writeFileSync("src/data/teams.json", JSON.stringify(teams));
writeFileSync("src/data/races.json", JSON.stringify(races));
console.log(
  `${season} añadida: campeón ${d1?.Driver.familyName ?? "—"}, constructores ${c1?.Constructor.name ?? "—"}, ` +
    `${driverRows.length} pilotos, ${constructors.length} equipos y ${schedule.length} carreras.`,
);
