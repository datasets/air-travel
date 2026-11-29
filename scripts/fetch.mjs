// Download the World Bank World Development Indicators (WDI) API responses this
// dataset is built from into archive/, unchanged.
//   node scripts/fetch.mjs        (no dependencies; Node 18+; no API key)
//
//   wdi-<code>.json            all WDI economies and aggregates, 1970 to this year,
//                              for each of the four series below (one page each)
//   wdi-<code>-metadata.json   the series metadata: definition, source, licence
//   wdi-countries.json         the WDI economy list (which codes are aggregates)
//   worldbank-public-licenses.html  World Bank data licence page (optional)
//
// Then writes archive/sources.json (URL, bytes, sha256, WDI last-updated date,
// retrieval date) and leaves the build to scripts/build.mjs. Requests carry an
// identified User-Agent with a project contact; no personal details are sent.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://api.worldbank.org/v2";
export const SERIES = ["IS.AIR.DPRT", "IS.AIR.PSGR", "IS.AIR.GOOD.MT.K1", "SP.POP.TOTL"];
const LAST_YEAR = new Date().getUTCFullYear();

const FILES = [
  ...SERIES.map((code) => ({ name: `wdi-${code}.json`, url: `${API}/country/all/indicator/${code}?format=json&per_page=30000&date=1970:${LAST_YEAR}`, kind: "data", code })),
  ...SERIES.map((code) => ({ name: `wdi-${code}-metadata.json`, url: `${API}/sources/2/series/${code}/metadata?format=json`, kind: "metadata", code })),
  { name: "wdi-countries.json", url: `${API}/country?format=json&per_page=1000`, kind: "countries" },
  { name: "worldbank-public-licenses.html", url: "https://datacatalog.worldbank.org/public-licenses", kind: "page" },
];

const SOURCES = join(ARCHIVE, "sources.json");
const previous = existsSync(SOURCES) ? JSON.parse(readFileSync(SOURCES, "utf8")).files : [];
const out = { retrieved: new Date().toISOString().slice(0, 10), files: [] };

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json, text/html" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
}

for (const f of FILES) {
  let buf;
  try {
    buf = await get(f.url);
  } catch (e) {
    // Only the licence page may fail (keep the archived copy); the data must arrive.
    if (f.kind !== "page") throw new Error(`${f.name}: ${e.message}`);
    const old = previous.find((p) => p.name === f.name);
    if (old) out.files.push(old);
    console.warn(`${f.name}: ${e.message}, keeping the archived copy`);
    continue;
  }
  const record = { name: f.name, url: f.url, bytes: buf.length };
  if (f.kind === "data" || f.kind === "countries") {
    // Fail before writing if the API served an error or split the answer over pages.
    const json = JSON.parse(buf.toString("utf8"));
    const [meta, rows] = json;
    if (!Array.isArray(rows) || meta.pages !== 1 || rows.length !== Number(meta.total)) throw new Error(`${f.name}: unexpected response ${JSON.stringify(meta).slice(0, 200)}`);
    if (f.kind === "data") {
      if (String(meta.sourceid) !== "2") throw new Error(`${f.name}: not WDI (source ${meta.sourceid})`);
      if (rows.some((r) => r.indicator.id !== f.code)) throw new Error(`${f.name}: wrong indicator`);
      if (rows.length < 10000) throw new Error(`${f.name}: only ${rows.length} rows`);
      record.lastupdated = meta.lastupdated;
    }
    record.rows = rows.length;
  }
  if (f.kind === "metadata") {
    const json = JSON.parse(buf.toString("utf8"));
    const vars = json.source[0].concept[0].variable[0].metatype;
    const licence = vars.find((v) => v.id === "License_Type")?.value;
    if (!/CC BY-?4\.0/i.test(licence ?? "")) throw new Error(`${f.name}: licence is now "${licence}"; check before publishing`);
    record.license = licence;
  }
  writeFileSync(join(ARCHIVE, f.name), buf);
  record.sha256 = createHash("sha256").update(buf).digest("hex");
  out.files.push(record);
  console.log(`${f.name}  ${buf.length} bytes  sha256 ${record.sha256}${record.lastupdated ? `  WDI updated ${record.lastupdated}` : ""}`);
}
writeFileSync(SOURCES, JSON.stringify(out, null, 2) + "\n");
