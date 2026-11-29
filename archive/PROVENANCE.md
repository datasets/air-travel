# Provenance

All files in this folder were retrieved on 2026-11-29 by `scripts/fetch.mjs`, unchanged, with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)` and no API key. `sources.json` lists the same files with byte counts, checksums and the WDI last-updated date. Publisher: World Bank, World Development Indicators (WDI, API source id 2), last updated 2026-11-11 for all four series.

| File | URL | Bytes | sha256 |
|---|---|---|---|
| `wdi-IS.AIR.DPRT.json` | https://api.worldbank.org/v2/country/all/indicator/IS.AIR.DPRT?format=json&per_page=30000&date=1970:2026 | 3513332 | `f696e849fc63e756edb7bae30a61b8870356f98752fb8d880148400feed21052` |
| `wdi-IS.AIR.PSGR.json` | https://api.worldbank.org/v2/country/all/indicator/IS.AIR.PSGR?format=json&per_page=30000&date=1970:2026 | 3219183 | `08d8330452a82631c5d880e995f9d7a5d51cae4c808c3083e3492788d4ba2a84` |
| `wdi-IS.AIR.GOOD.MT.K1.json` | https://api.worldbank.org/v2/country/all/indicator/IS.AIR.GOOD.MT.K1?format=json&per_page=30000&date=1970:2026 | 3425750 | `b6f8a510deeab268102d798293f3b21e72cab0b2ab7fd9cb74e0b531dfeb2a0c` |
| `wdi-SP.POP.TOTL.json` | https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&per_page=30000&date=1970:2026 | 2994298 | `266baaccbb0d7978d36305881dab544beccf22962b463677a8ff5f694115bd7e` |
| `wdi-IS.AIR.DPRT-metadata.json` | https://api.worldbank.org/v2/sources/2/series/IS.AIR.DPRT/metadata?format=json | 4512 | `7efc872def257da9d832c06f2e26581030a968bc46bac12ba24eb378590ec3d1` |
| `wdi-IS.AIR.PSGR-metadata.json` | https://api.worldbank.org/v2/sources/2/series/IS.AIR.PSGR/metadata?format=json | 4401 | `954ef1e6041ada13e681007c2ebf176c993d1500a1188dff58c89152893efc88` |
| `wdi-IS.AIR.GOOD.MT.K1-metadata.json` | https://api.worldbank.org/v2/sources/2/series/IS.AIR.GOOD.MT.K1/metadata?format=json | 4524 | `ffc9272bc868196f6aba92bf568fb7b750989d954e9e94952945c3c64d280a26` |
| `wdi-SP.POP.TOTL-metadata.json` | https://api.worldbank.org/v2/sources/2/series/SP.POP.TOTL/metadata?format=json | 6145 | `f2b3d8d1ca680cba56b75e2086e50b39bda001077d983b8b2774a169a7fd0a4d` |
| `wdi-countries.json` | https://api.worldbank.org/v2/country?format=json&per_page=1000 | 113955 | `99c199efc2fc2880c169eb611f5a32ba69adc0e225b83f54fe384a5d66ba2448` |
| `worldbank-public-licenses.html` | https://datacatalog.worldbank.org/public-licenses | 17657 | `f7106582fe705d8ea31c2bd7ef726636942b870104a88d882563b16bcece3910` |

Notes:

- Each data request asks for every WDI economy and aggregate (`country/all`) from 1970 to the current year in one page; the fetch fails if the API splits the answer, reports a source other than WDI or returns another indicator. 2024 and 2025 are present in the responses for population but empty for the three aviation series, whose WDI reference period is 1970-2023.
- The API leaves `countryiso3code` empty for the four income groups; `scripts/build.mjs` maps their two-letter ids (`XD`, `XT`, `XN`, `XM`) to `HIC`, `UMC`, `LMC`, `LIC` through `wdi-countries.json`.
- `wdi-countries.json` marks 79 entries as aggregates (`region.value` "Aggregates") and 217 as economies; 185 economies have at least one aviation value and are in `data/air-travel-by-country.csv`.
- The world rows were also checked against an earlier private extract of the world series (WDI, retrieved 2026-11-25, same 2026-11-11 update): the world passenger, departure and population values match.

## Series definitions

From the WDI series metadata (`wdi-<code>-metadata.json`), `Longdefinition`, quoted verbatim:

- IS.AIR.PSGR, Air transport, passengers carried: "Air carrier data per country refers to passengers carried by airlines registered in that country regardless of the origin or destination of the passengers."
- IS.AIR.DPRT, Air transport, registered carrier departures worldwide: "Registered carrier departures worldwide are domestic takeoffs and takeoffs abroad of air carriers registered in the country."
- IS.AIR.GOOD.MT.K1, Air transport, freight (million ton-km): "Air freight is the volume of freight, express, and diplomatic bags carried on each flight stage (operation of an aircraft from takeoff to its next landing), measured in metric tons times kilometers traveled."
- SP.POP.TOTL, Population, total: "Total population is based on the de facto definition of population, which counts all residents regardless of legal status or citizenship. The values shown are midyear estimates."

Source of the three aviation series (`Source`, the same for all three):

> Civil Aviation Statistics of the World, International Civil Aviation Organization (ICAO), uri: https://data.icao.int/newdataplus/#:~:text=ICAO%20data%20is%20comprised%20of,information%20about%20commercial%20air%20carriers;
> ICAO Staff estimates, International Civil Aviation Organization (ICAO), uri: https://data.icao.int/newdataplus/#:~:text=ICAO%20data%20is%20comprised%20of,information%20about%20commercial%20air%20carriers

Methodology (`Statisticalconceptandmethodology`, IS.AIR.PSGR; the same text is given for the other two aviation series):

> Methodology: The data is obtained from airports, airport operators, airport websites and/or civil aviation authorities.  Data on passengers are reported annually by each State (for all its commercial air carriers, including scheduled and non-scheduled flights) via standardized forms sent to ICAO. 
>
> Each passenger is counted once per flight number and not repeatedly on each individual stage of that flight, with a single exception that a passenger flying on both the international and domestic stages of the same flight should be counted as both a domestic and an international passenger.
>
> Where some carriers do not report, ICAO may use historical reports or published flight-schedules to estimate their traffic.
> Statistical concept(s): The number of passengers carried is obtained by counting each passenger on a particular flight (with one flight number) once only and not repeatedly on each individual stage of that flight, with a single exception that a passenger flying on both the international and domestic stages of the same flight should be counted as both a domestic and an international passenger.

Limitations (`Limitationsandexceptions`, same for all three):

> While ICAO aviation data provide a globally standardized and comprehensive view of air transport activity, several limitations affect their accuracy and comparability. Data quality depends on the completeness and consistency of country reporting, which can vary due to differences in national statistical capacity, regulatory environments, and adherence to ICAO definitions. Some countries may not report all relevant data, leading ICAO to estimate missing values using historical submissions and published schedules, which can introduce uncertainty. Changes in airline registration, mergers, or operational practices may also affect the attribution of traffic statistics. Additionally, the aggregation of scheduled and non-scheduled services, as well as the treatment of transit and transfer passengers, may differ across countries, impacting cross-country comparability.

## Licence

Each of the four series' WDI metadata gives (fields `License_Type` and `License_URL`):

> License_Type: CC BY-4.0
> License_URL: https://datacatalog.worldbank.org/public-licenses#cc-by

(identical for IS.AIR.DPRT, IS.AIR.GOOD.MT.K1 and SP.POP.TOTL; `scripts/fetch.mjs` stops if any of them changes.)

The World Bank licence page (`worldbank-public-licenses.html`, https://datacatalog.worldbank.org/public-licenses) says, quoted verbatim:

> The World Bank Group makes data publicly available according to open data standards and licenses datasets under the Creative Commons Attribution 4.0 International license (CC-BY 4.0). Many datasets are available under other licenses. They are labeled accordingly, and when they are accessed by users, users agree to comply with all of the terms of the respective licenses, as explained below.

> The Creative Commons Attribution 4.0 International license allows users to copy, modify and distribute data in any format for any purpose, including commercial use. Users are only obligated to give appropriate credit (attribution) and indicate if they have made any changes, including translations.

> CC-BY 4.0, with the additional terms below, is the default license for all Datasets produced by the World Bank itself and distributed as open data.

The additional terms are a dispute-resolution procedure (mediation, then UNCITRAL arbitration); they add no use restriction.

Decision: CC-BY-4.0. Some WDI indicators carry third-party terms (their `License_Type` then names another licence, or WDI's notes say the data may not be redistributed); these four do not: the World Bank labels each of them CC BY 4.0 in its own series metadata, including the three that come from ICAO. ICAO sells its full traffic database separately (ICAO Data+); this dataset uses only the country-year totals the World Bank publishes openly. The underlying counts are facts. Changes made here: the four series are joined by country and year, cut to 1970 onward and to 12 aggregates, and `passengers_per_resident` is calculated.

Attribution: International Civil Aviation Organization (ICAO), Civil Aviation Statistics of the World and ICAO staff estimates; UN Population Division, World Population Prospects, and others; via World Bank, World Development Indicators (CC BY 4.0). Passengers per resident calculated by DataHub.
