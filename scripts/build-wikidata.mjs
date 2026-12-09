// Datos de los pilotos que Jolpica no tiene o tiene mal, a partir del artículo de Wikipedia que enlaza:
// - src/data/deaths.json: fecha de fallecimiento, para que la ficha muestre "Falleció el …, a los N
//   años" en lugar de una edad de más de 100 años. Valor: "AAAA-MM-DD", o "AAAA" si solo se sabe el año.
// - src/data/wiki-links.json: el artículo correcto de los pilotos cuyo enlace en Jolpica lleva a una
//   página de desambiguación ("Jean Lucas may refer to…"). Sin él se quedan sin foto de Commons.
// Pasos:
//   1. Jolpica: todos los pilotos (id, fecha de nacimiento y enlace a Wikipedia).
//   2. Wikipedia: el elemento de Wikidata de cada artículo (siguiendo redirecciones y desambiguaciones).
//   3. Wikidata (SPARQL): fecha de fallecimiento (P570) y su precisión.
// Uso: node scripts/build-wikidata.mjs
import { writeFileSync } from "node:fs";

const UA = { "user-agent": "F1Majoda/1.0 (sitio de fans sin fines comerciales)" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, init = {}) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { ...init, headers: { ...UA, ...init.headers } });
    if (res.ok) return res.json();
    if (res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status} en ${url.slice(0, 120)}`);
    // Wikipedia limita a los clientes anónimos: respetamos Retry-After o esperamos cada vez más
    const retryAfter = Number(res.headers.get("retry-after"));
    const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 5000 * 2 ** attempt;
    console.warn(`  HTTP ${res.status}, reintento ${attempt + 1} en ${Math.round(wait / 1000)} s…`);
    await sleep(wait);
  }
  throw new Error(`fallo ${url.slice(0, 120)}`);
}

// ---- 1. Pilotos de Jolpica ----
const drivers = [];
for (let offset = 0; ; offset += 100) {
  const data = await getJson(`https://api.jolpi.ca/ergast/f1/drivers.json?limit=100&offset=${offset}`);
  await sleep(450);
  drivers.push(...data.MRData.DriverTable.Drivers);
  if (offset + 100 >= Number(data.MRData.total)) break;
}
console.log(`${drivers.length} pilotos en Jolpica`);

// ---- 2. Artículo de Wikipedia → elemento de Wikidata ----
const titleOf = (url) => {
  const m = /^https?:\/\/en\.wikipedia\.org\/wiki\/(.+)$/.exec(url ?? "");
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]).replaceAll("_", " ");
  } catch {
    return m[1].replaceAll("_", " ");
  }
};
const byTitle = new Map(); // título → driverIds
for (const d of drivers) {
  const t = titleOf(d.url);
  if (t) byTitle.set(t, [...(byTitle.get(t) ?? []), d.driverId]);
}
const wiki = (params) =>
  getJson("https://en.wikipedia.org/w/api.php", {
    method: "POST",
    body: new URLSearchParams({ action: "query", format: "json", formatversion: "2", redirects: "1", ...params }),
  });

/** Título → { qid, disambiguation } de cada artículo, siguiendo normalizaciones y redirecciones. */
async function resolve(titles) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50);
    const data = await wiki({ prop: "pageprops", ppprop: "wikibase_item|disambiguation", titles: batch.join("|") });
    const follow = new Map();
    for (const n of data.query.normalized ?? []) follow.set(n.from, n.to);
    for (const r of data.query.redirects ?? []) follow.set(r.from, r.to);
    const final = (t) => {
      let x = t;
      for (let k = 0; k < 5 && follow.has(x); k++) x = follow.get(x);
      return x;
    };
    const pages = new Map(data.query.pages.map((pg) => [pg.title, pg]));
    for (const t of batch) {
      const pg = pages.get(final(t));
      if (pg) out.set(t, { title: pg.title, qid: pg.pageprops?.wikibase_item, disambiguation: pg.pageprops?.disambiguation !== undefined });
    }
    await sleep(1000);
  }
  return out;
}

/**
 * Muchos enlaces de Jolpica a pilotos antiguos llevan a una página de desambiguación ("Jean Lucas may
 * refer to…"). En ese caso se toma el enlace de la línea que habla de un piloto.
 */
async function driverLinks(disambiguationTitles) {
  const out = new Map();
  for (let i = 0; i < disambiguationTitles.length; i += 50) {
    const batch = disambiguationTitles.slice(i, i + 50);
    const data = await wiki({ prop: "revisions", rvprop: "content", rvslots: "main", titles: batch.join("|") });
    for (const pg of data.query.pages) {
      const lines = (pg.revisions?.[0]?.slots?.main?.content ?? "").split("\n").filter((l) => l.startsWith("*") && l.includes("[["));
      const line =
        lines.find((l) => /racing driver|racecar driver|race car driver|Formula One|Grand Prix/i.test(l)) ??
        lines.find((l) => /driver|motor ?racing/i.test(l));
      const target = line && /\[\[([^\]|#]+)/.exec(line)?.[1]?.trim();
      if (target) out.set(pg.title, target);
    }
    await sleep(1000);
  }
  return out;
}

const qidOf = new Map(); // driverId → Qid
const first = await resolve([...byTitle.keys()]);
const dis = [...first.values()].filter((r) => r.disambiguation).map((r) => r.title);
const targets = await driverLinks(dis);
const second = await resolve([...new Set(targets.values())]);
let fixed = 0;
const links = {}; // driverId → artículo correcto (solo los que enlazan a una desambiguación)
const articleUrl = (title) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(" ", "_"))}`;
for (const [title, ids] of byTitle) {
  const r = first.get(title);
  if (!r) continue;
  let q = r.qid;
  if (r.disambiguation) {
    const t = second.get(targets.get(r.title));
    q = t && !t.disambiguation ? t.qid : undefined;
    if (q) {
      fixed++;
      for (const id of ids) links[id] = articleUrl(t.title);
    } else console.warn(`  sin resolver: ${title} (desambiguación)`);
  }
  if (q) for (const id of ids) qidOf.set(id, q);
}
writeFileSync(
  "src/data/wiki-links.json",
  JSON.stringify(Object.fromEntries(Object.entries(links).sort(([a], [b]) => a.localeCompare(b))), null, 1) + "\n",
);
console.log(`${dis.length} enlaces a desambiguaciones, ${fixed} resueltos`);
console.log(`${qidOf.size} con elemento de Wikidata`);

// ---- 3. Fecha de fallecimiento en Wikidata ----
const qids = [...new Set(qidOf.values())];
const deathOf = new Map(); // Qid → "AAAA-MM-DD" | "AAAA"
for (let i = 0; i < qids.length; i += 300) {
  const values = qids.slice(i, i + 300).map((q) => `wd:${q}`).join(" ");
  const query = `SELECT ?item ?death ?precision WHERE {
    VALUES ?item { ${values} }
    ?item p:P570 ?st . ?st a wikibase:BestRank ; psv:P570 [ wikibase:timeValue ?death ; wikibase:timePrecision ?precision ] .
  }`;
  const data = await getJson("https://query.wikidata.org/sparql", {
    method: "POST",
    headers: { accept: "application/sparql-results+json", "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ query }),
  });
  for (const b of data.results.bindings) {
    const q = b.item.value.split("/").pop();
    const iso = b.death.value.slice(0, 10);
    const precision = Number(b.precision.value);
    const value = precision >= 11 ? iso : iso.slice(0, 4);
    // Si hay varias, la más precisa
    if (!deathOf.has(q) || value.length > deathOf.get(q).length) deathOf.set(q, value);
  }
  await sleep(1000);
}

const out = {};
for (const d of drivers) {
  const death = deathOf.get(qidOf.get(d.driverId));
  if (death) out[d.driverId] = death;
}
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync("src/data/deaths.json", JSON.stringify(sorted, null, 1) + "\n");
console.log(`${Object.keys(sorted).length} pilotos fallecidos guardados`);

// Revisión: nacidos hace más de 95 años sin fecha de fallecimiento (enlace roto, desambiguación…)
const now = new Date().getUTCFullYear();
const suspects = drivers.filter((d) => !out[d.driverId] && d.dateOfBirth && now - Number(d.dateOfBirth.slice(0, 4)) > 95);
console.log(`${suspects.length} nacidos hace más de 95 años sin fecha de fallecimiento:`);
for (const d of suspects) console.log(`  ${d.driverId} (${d.dateOfBirth}) ${qidOf.get(d.driverId) ?? "sin Qid"} ${d.url ?? ""}`);
