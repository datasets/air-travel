The world's airlines carried 4.3 billion passengers in 2023, 14 times as many as in 1970. Covid had cut traffic by 60% in 2020. The 2019 peak has since been passed: ICAO [counts 4.7 billion passengers in 2024](https://www.icao.int/sites/default/files/annual-report-2024/World%20of%20Air%20Transport/ARC_2024_Tables_final_EN.pdf), against 4.5 billion in 2019; the World Bank file used here stops at 2023. This dataset gives aircraft departures, passengers carried and air freight for each country's airlines year by year since 1970, from the International Civil Aviation Organization (ICAO) as published in the World Bank's World Development Indicators (WDI), with each country's population and passengers per resident.

**Read this first:** the aviation figures count the airlines *registered in* a country, wherever they fly. It is not the number of trips a country's residents take, and not the traffic at the country's airports. A passenger on an Irish-registered airline flying from Madrid to Berlin counts for Ireland.

## What stands out

In 2023 airlines registered in Ireland carried 192.5 million passengers, the third-largest total among the 149 economies with a published 2023 passenger value after the United States (941.6 million) and China (619.2 million), and ahead of India (180.4 million). That is 36.2 passengers for each of Ireland's 5.3 million residents, 2.55 times the next-highest ratio (Qatar, 14.2). The figure measures passengers carried by airlines registered in Ireland, not trips taken by Ireland's residents.

Worldwide, passengers fell from 4.46 billion in 2019 to 1.77 billion in 2020 and were back to 4.27 billion in 2023, still 4.2% below 2019.

## Data

Two files with the same columns. Every year from 1970 to the latest year with aviation data (2023 at retrieval) is listed; values WDI does not publish are left empty, never filled in.

- `data/air-travel-by-country.csv`: 185 economies (those with any aviation value in WDI), one row per economy and year (9,990 rows). 32 economies on the WDI list with no aviation value in any year are left out.
- `data/air-travel-world-and-regions.csv`: WDI's own aggregates for the world (`WLD`), the seven World Bank regions (`EAS`, `ECS`, `LCN`, `MEA`, `NAC`, `SAS`, `SSF`) and four income groups (`HIC`, `UMC`, `LMC`, `LIC`) (648 rows).

Columns:

- `country_code`: World Bank code (ISO 3166-1 alpha-3 for economies; `XKX` is Kosovo).
- `country_name`: World Bank name.
- `year`: calendar year.
- `departures`: registered carrier departures worldwide (WDI `IS.AIR.DPRT`): domestic takeoffs and takeoffs abroad of air carriers registered in the country. A multi-stop flight makes several departures.
- `passengers`: passengers carried (WDI `IS.AIR.PSGR`) by airlines registered in the country, domestic and international, scheduled and non-scheduled, "regardless of the origin or destination of the passengers". A passenger is normally counted once per flight number, but a passenger travelling on both domestic and international stages of the same flight is counted in both categories. Transfers to a different flight number and repeat journeys are counted again.
- `freight_million_tonne_km`: air freight (WDI `IS.AIR.GOOD.MT.K1`): freight, express and diplomatic bags carried on each flight stage, in millions of tonne-kilometres (tonnes times kilometres flown).
- `population`: estimated midyear population, counting all residents regardless of legal status or citizenship (WDI `SP.POP.TOTL`).
- `passengers_per_resident`: `passengers / population`, rounded to 4 decimals. Calculated for this dataset; a measure of traffic relative to country size, not of how often residents fly.

Coverage: 149 economies have a 2023 passenger figure, 156 have one for 2019 and 114 for 1970. WDI publishes no aviation figures for the world, East Asia & Pacific, Europe & Central Asia or upper-middle-income group for 1972, although most countries have one. World freight starts in 1973. Some country series have long gaps: Norway and Denmark have no passenger figure after 2004 and Sweden none for 2005-2009, so do not read gaps as zero.

## Caveats

- **Registration, not residence or location.** Among economies with both passenger and population values for 2023, the highest passengers-per-resident ratios are Ireland 36.2, Qatar 14.2, Iceland 11.3, the United Arab Emirates 8.7 and Singapore 8.0. These ratios divide registered airlines' passenger totals by resident population; they do not identify passengers' residence or flight routes. Changes in airline registration, mergers and subsidiaries can affect country attribution.
- **Estimates.** ICAO estimates traffic for carriers that do not report, from earlier reports or published schedules ("ICAO staff estimates"); the WDI aggregates and some country values are therefore not whole numbers.
- **Comparability.** In WDI's words, "the aggregation of scheduled and non-scheduled services, as well as the treatment of transit and transfer passengers, may differ across countries".
- **Aggregates.** The world and group rows are WDI's, not sums made here. For years with published world aviation totals, the country rows sum to those totals within rounding, except in 2010 and 2011. In those two years, country rows account for about 99.3% of world passengers and 96% of world freight. Country population totals exclude the 32 economies omitted from the country file and therefore do not equal world population.
- Departures and passengers do not measure distance flown, seats, load factors or emissions.
- Values are as published in the WDI update of 11 November 2026; WDI revises past years.

## Source and licence

World Bank, World Development Indicators, retrieved 2026-11-29 through the World Bank Indicators API v2 (no key; for example https://api.worldbank.org/v2/country/all/indicator/IS.AIR.PSGR?format=json), WDI last updated 2026-11-11:

- Air transport, registered carrier departures worldwide (IS.AIR.DPRT): https://data.worldbank.org/indicator/IS.AIR.DPRT
- Air transport, passengers carried (IS.AIR.PSGR): https://data.worldbank.org/indicator/IS.AIR.PSGR
- Air transport, freight (million ton-km) (IS.AIR.GOOD.MT.K1): https://data.worldbank.org/indicator/IS.AIR.GOOD.MT.K1
- Population, total (SP.POP.TOTL): https://data.worldbank.org/indicator/SP.POP.TOTL

The three aviation series come from the International Civil Aviation Organization (ICAO), Civil Aviation Statistics of the World and ICAO staff estimates; population from the UN Population Division (World Population Prospects), national statistical offices, Eurostat and others.

Licence: Creative Commons Attribution 4.0 (CC BY 4.0). The WDI metadata for each of the four series states `License_Type: CC BY-4.0`, linking to https://datacatalog.worldbank.org/public-licenses#cc-by, where the World Bank adds a dispute-resolution clause. Cite as: International Civil Aviation Organization, Civil Aviation Statistics of the World and ICAO staff estimates, and UN Population Division and others, via World Bank, World Development Indicators; passengers per resident calculated by DataHub. Details and quotes are in `archive/PROVENANCE.md` in the GitHub repository.

The data is updated annually from the WDI API: a monthly job (`scripts/fetch.mjs`, then `scripts/build.mjs`) commits only when WDI's figures change.
