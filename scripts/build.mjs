// Build data/*.csv from the WDI API responses in archive/ (run scripts/fetch.mjs first).
//   node scripts/build.mjs        (no dependencies; Node 18+; offline)
//
// Writes:
//   data/air-travel-by-country.csv        one row per economy and year
//   data/air-travel-world-and-regions.csv one row per WDI aggregate (world, 7 regions,
//                                         4 income groups) and year
// Years run from 1970 to the last year with any aviation value. Every year is kept;
// a value WDI does not publish stays empty (never filled in or summed by us).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(readFileSync(join(ROOT, "archive", f), "utf8"));

const COLUMNS = [
  ["departures", "IS.AIR.DPRT"],
  ["passengers", "IS.AIR.PSGR"],
  ["freight_million_tonne_km", "IS.AIR.GOOD.MT.K1"],
  ["population", "SP.POP.TOTL"],
];
const AGGREGATES = ["WLD", "EAS", "ECS", "LCN", "MEA", "NAC", "SAS", "SSF", "HIC", "UMC", "LMC", "LIC"];
const FIRST_YEAR = 1970;

// Economies (not aggregates) from the WDI country list.
const [, countryList] = read("wdi-countries.json");
const isEconomy = new Map(countryList.map((c) => [c.id, c.region.value.trim() !== "Aggregates"]));
// The API leaves countryiso3code empty for the income groups; map their 2-letter id.
const iso3FromIso2 = new Map(countryList.map((c) => [c.iso2Code, c.id]));

const names = new Map();
const values = new Map(); // `${iso3}|${year}` -> {column: number}
const updated = new Set();
for (const [col, code] of COLUMNS) {
  const [meta, rows] = read(`wdi-${code}.json`);
  if (String(meta.sourceid) !== "2" || meta.pages !== 1 || rows.length !== meta.total) throw new Error(`${code}: unexpected response`);
  updated.add(meta.lastupdated);
  for (const r of rows) {
    if (r.indicator.id !== code) throw new Error(`${code}: wrong indicator in response`);
    const id = r.countryiso3code || iso3FromIso2.get(r.country.id);
    if (!id) throw new Error(`${code}: row without ISO3 code: ${r.country.value}`);
    names.set(id, r.country.value);
    if (r.value === null) continue;
    const key = `${id}|${r.date}`;
    if (!values.has(key)) values.set(key, {});
    if (values.get(key)[col] !== undefined) throw new Error(`${code}: duplicate ${key}`);
    values.get(key)[col] = r.value;
  }
}
if (updated.size !== 1) throw new Error(`series come from different WDI updates: ${[...updated]}`);

const aviation = COLUMNS.slice(0, 3).map(([c]) => c);
const hasAviation = (v) => v && aviation.some((c) => v[c] !== undefined);
let lastYear = FIRST_YEAR;
const withAviation = new Set();
for (const [key, v] of values) {
  if (!hasAviation(v)) continue;
  const [id, year] = key.split("|");
  lastYear = Math.max(lastYear, Number(year));
  withAviation.add(id);
}

const cell = (x) => (x === undefined || x === null ? "" : String(x));
const quote = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const HEADER = ["country_code", "country_name", "year", ...COLUMNS.map(([c]) => c), "passengers_per_resident"];

function rowsFor(ids) {
  const out = [];
  for (const id of ids) {
    for (let year = FIRST_YEAR; year <= lastYear; year++) {
      const v = values.get(`${id}|${year}`) ?? {};
      const ratio = v.passengers !== undefined && v.population ? (v.passengers / v.population).toFixed(4) : "";
      out.push([id, quote(names.get(id)), year, ...COLUMNS.map(([c]) => cell(v[c])), ratio].join(","));
    }
  }
  return out;
}

const economies = [...withAviation].filter((id) => isEconomy.get(id) === true).sort();
const unknown = [...withAviation].filter((id) => !isEconomy.has(id));
if (unknown.length) throw new Error(`codes not in the WDI country list: ${unknown}`);
for (const id of AGGREGATES) if (!withAviation.has(id)) throw new Error(`aggregate ${id} has no aviation data`);

mkdirSync(join(ROOT, "data"), { recursive: true });
const byCountry = rowsFor(economies);
const regions = rowsFor(AGGREGATES);
writeFileSync(join(ROOT, "data", "air-travel-by-country.csv"), [HEADER.join(","), ...byCountry].join("\n") + "\n");
writeFileSync(join(ROOT, "data", "air-travel-world-and-regions.csv"), [HEADER.join(","), ...regions].join("\n") + "\n");
console.log(`WDI update ${[...updated][0]}; years ${FIRST_YEAR}-${lastYear}; ${economies.length} economies (${byCountry.length} rows); ${AGGREGATES.length} aggregates (${regions.length} rows)`);
