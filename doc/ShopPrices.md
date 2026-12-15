# Shop prices for recipe prices

Where daily Estonian shop prices could come from, so a recipe can show its price when the home has
typed in no price for a food. Task 030. Checked on 2026-12-15. This is not legal advice.

## What we need

For each food key in `src/lib/food-names.ts` (75 today, perhaps 150 later): the cheapest price per kg,
per l or per piece at each chain, and the day it was seen. Once a day is plenty. Not products, not
EANs, not the whole database.

## The sources

| | [ostukorvid.ee](https://ostukorvid.ee) | [toiduhind.ee](https://toiduhind.ee) | [soodsamalt.ee](https://www.soodsamalt.ee) |
| --- | --- | --- | --- |
| Chains | 9: Selver, Coop, Rimi, Maxima, Prisma, Kaupmees, A1000, Sumena, Hinnapomm, Lidl | 4: Rimi, Barbora, Selver, Coop | 15+, incl. Lidl, Prisma, Maxima |
| Products | 223 287 | ~16 000 | 200 000+ |
| Updated | daily | daily, freshness shown per price | daily |
| Loyalty-card prices | yes, per card | no, shelf price only | not stated |
| **Food-level groups** | **yes: categories such as Sibul, Kartul, Porgand, Kapsas, Hapukapsas, Hakkliha, Juust, Riivjuust, Piim, Hapukoor, Jahu, Riis, Rapsiõli, Riivsai, Seened, Porrulauk, Peekon** | a 33-item basket with "typical goods" (cheapest potato €/kg); its dinner planner maps ingredients to products | not seen |
| Price per kg/l | per product | yes, shown | per product |
| API / data | none public | none; one CSV for the 33-item basket (`/api/toidukorv.csv`) | none public |
| Terms | none found; robots.txt says `use=reference`, blocks AI crawlers | **bans scraping without written permission** (§8) | none found; robots.txt allows all |
| Who | one person, ostukorvid@gmail.com, running for 62 months | SERP MEDIA OÜ (14118596), info@toiduhind.ee | info@soodsamalt.ee |
| Note | | runs its own recipes and meal planner: a competitor | |

Two more sites turned up and were not checked closely: poehinnad.ee (Loomela, asks shops for APIs
itself) and eestihinnad.ee (terms ban bulk copying without an agreement).

## Recommendation: ask ostukorvid.ee first

Its categories already solve the hard part of this task. A shop sells "Sibul kollane 1kg, Rimi";
a recipe needs "sibul". ostukorvid.ee groups products into foods like that across nine chains,
by hand. Most of our foods have a category with the same name. A licence for "cheapest price per
kg in category X at chain Y, today" is about 75 numbers a chain a day: small, and far from copying
the database.

It is run by one person, so the answer is a yes or no from them, not a legal department.

If they say no: ask soodsamalt.ee with the same e-mail. Toiduhind.ee last, as it builds the same
thing we do. Collecting from the chains' own e-shops is the fallback, and then our own mapping
from food to product is needed (a person checks it; AI may suggest it).

## Legal, in short

Copying a substantial part of a comparator's database can break the EU database right (Directive
96/9/EC; CJEU C-202/12 _Innoweb_, where a meta search engine was held to re-use a substantial
part). A few category minimums a day, with permission, is the safe way. Questions for a lawyer, if
it ever grows: does a daily minimum per category count as a substantial part over time; can we
cache the prices; may the app be paid.

## E-mail draft (to ostukorvid@gmail.com)

> **Teema:** Kategooriate odavaimad kilohinnad retseptirakendusele: kas tohib kasutada?
>
> Tere!
>
> Teen retseptirakendust ([retsept.ezysmart.ee](https://retsept.ezysmart.ee)), mis näitab, kui palju
> üks toit maksma läheb. Praegu peab iga pere hinnad ise sisse kirjutama. Tahaks, et rakendus
> pakuks vaikimisi poe hinda ja näitaks, kust ja millal see hind on.
>
> Teie kategooriad (sibul, kartul, hakkliha, riis…) on täpselt see, mida retseptil vaja on. Kas
> oleksite nõus, et kasutame neist igapäevaselt väikest osa? Meil oleks vaja:
>
> - umbes 75 kategooriat (hiljem kuni 150);
> - igas poeketis kategooria odavaim hind kilo, liitri või tüki kohta;
> - kuupäev, millal hind on võetud.
>
> Rohkem mitte: ei tooteid, ei EAN-koode, ei ajalugu. Üks päring päevas.
>
> Vastutasuks näitame iga hinna juures „Allikas: ostukorvid.ee" koos lingiga teie kategooria
> lehele. Kui teil on API või andmefail, kasutame seda; kui ei ole, siis küsiksin, kuidas teile
> kõige mugavam oleks. Kui soovite tasu, andke teada, mis tingimustel.
>
> Aitäh!
>
> [nimi]
> [kontakt]

The same text works for info@soodsamalt.ee after changing the site name and the category sentence.

## When there is an answer

Follow-up `doc/todo/033-shopPricesCron.md`: a daily Cron Trigger on the Worker fills a
`shop_prices` table; a home's own price wins, a shop price fills in where there is none, with its
date and source shown.
