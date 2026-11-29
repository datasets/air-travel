# Fact check: air-travel

Claim (README "What stands out"): In 2023 airlines registered in Ireland carried 192.5 million passengers, the third-largest total among the 149 economies with a published 2023 passenger value after the United States (941.6 million) and China (619.2 million), ahead of India (180.4 million); 36.2 passengers for each of Ireland's 5.3 million residents, 2.55 times the next-highest ratio (Qatar, 14.2). Worldwide, passengers fell from 4.46 billion in 2019 to 1.77 billion in 2020 and were 4.27 billion in 2023, 4.2% below 2019. The lead paragraph's "about 0.53 for every person alive" is `worldPerResident2023`.

The ranking covers only the 149 economies with a published 2023 passenger value. Norway last reported 12.3 million passengers in 2004 and Denmark 6.4 million in 2004; these historical observations do not establish their 2023 totals or an unconditional world ranking.

Recompute (run in the dataset root; the CSV parser handles quoted names such as "Korea, Rep."):

```sh
node -e 'const fs=require("fs");const rd=f=>{const[h,...L]=fs.readFileSync(f,"utf8").trim().split("\n");const H=h.split(",");return L.map(l=>{const c=l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(x=>x.replace(/,$/,"").replace(/^"|"$/g,""));return Object.fromEntries(H.map((k,i)=>[k,c[i]]))})};const C=rd("data/air-travel-by-country.csv"),W=rd("data/air-travel-world-and-regions.csv").filter(r=>r.country_code=="WLD");const y=C.filter(r=>r.year=="2023"&&r.passengers!=="");const byP=[...y].sort((a,b)=>b.passengers-a.passengers),byR=[...y].sort((a,b)=>b.passengers_per_resident-a.passengers_per_resident);const irl=y.find(r=>r.country_code=="IRL"),w=k=>W.find(r=>r.year==k);console.log({economies2023:y.length,top5passengers:byP.slice(0,5).map(r=>[r.country_name,Math.round(r.passengers)]),irlRankPassengers:byP.indexOf(irl)+1,irlPassengers:+irl.passengers,irlPopulation:+irl.population,irlPerResident:+irl.passengers_per_resident,irlShareOfWorldPct:(100*irl.passengers/w("2023").passengers).toFixed(1),top3perResident:byR.slice(0,3).map(r=>[r.country_name,+r.passengers_per_resident]),irlVsSecondPerResident:(irl.passengers_per_resident/byR[1].passengers_per_resident).toFixed(2),world2019:Math.round(w("2019").passengers),world2020:Math.round(w("2020").passengers),world2023:Math.round(w("2023").passengers),world2023vs2019pct:(100*(w("2023").passengers/w("2019").passengers-1)).toFixed(1),worldPerResident2019:+w("2019").passengers_per_resident,worldPerResident2023:+w("2023").passengers_per_resident,worldPerResident1970:+w("1970").passengers_per_resident,rowsCountry:C.length,economies:new Set(C.map(r=>r.country_code)).size})'
```

Output:

```
{
  economies2023: 149,
  top5passengers: [
    [ 'United States', 941557000 ],
    [ 'China', 619215886 ],
    [ 'Ireland', 192528432 ],
    [ 'India', 180415784 ],
    [ 'Turkiye', 125940241 ]
  ],
  irlRankPassengers: 3,
  irlPassengers: 192528432,
  irlPopulation: 5311538,
  irlPerResident: 36.2472,
  irlShareOfWorldPct: '4.5',
  top3perResident: [
    [ 'Ireland', 36.2472 ],
    [ 'Qatar', 14.1995 ],
    [ 'Iceland', 11.2594 ]
  ],
  irlVsSecondPerResident: '2.55',
  world2019: 4455690101,
  world2020: 1771894087,
  world2023: 4268984474,
  world2023vs2019pct: '-4.2',
  worldPerResident2019: 0.5729,
  worldPerResident2023: 0.5295,
  worldPerResident1970: 0.0843,
  rowsCountry: 9990,
  economies: 185
}
```

Largest last-reported passenger totals of economies with no 2023 value:

```sh
python3 -c "import csv;R=list(csv.DictReader(open('data/air-travel-by-country.csv')));L={};[L.__setitem__(r['country_code'],(r['year'],float(r['passengers']),r['country_name'])) for r in R if r['passengers']];print(sorted([v for v in L.values() if v[0]!='2023'],key=lambda v:-v[1])[:3])"
```

Things to check: Ireland 2023 (192,528,432) and the world figures against https://data.worldbank.org/indicator/IS.AIR.PSGR and the archived `archive/wdi-IS.AIR.PSGR.json`; that `passengers_per_resident` is passengers / population rounded to 4 decimals; that 1972 world aviation values are empty, not zero; population is present; the licence fields in `archive/wdi-*-metadata.json`. Fact-check from the archived responses rather than re-fetching.
