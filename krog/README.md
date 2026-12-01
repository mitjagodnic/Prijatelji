# Friends

Mobilna spletna aplikacija (PWA) za kategoriziranje in prioritiziranje ljudi v tvojem življenju.
Uvoziš kontakte iz telefona in ljudi z Instagrama, za vsako osebo odgovoriš na kratek vprašalnik,
aplikacija jo uvrsti v enega od petih krogov in ti vsak dan pove, koga je čas poklicati, mu pisati ali ga
povabiti na kavo, pijačo, kosilo, večerjo, k sebi domov ali na dopust.

Vsi podatki ostanejo v napravi (IndexedDB). Strežnika ni.

## Kako deluje

### 1. Uvoz

| Vir | Kako |
| --- | --- |
| Android (Chrome) | gumb **Izberi iz imenika** (Contact Picker API) |
| iPhone | Stiki → Seznami → pridrži »Vsi stiki« → Izvozi → `.vcf` |
| Google Stiki | contacts.google.com → Izvozi → vCard |
| Instagram | Accounts Center → Download your information → samo »Followers and following«, format **JSON** → naloži ZIP |

Instagram ne dovoli branja sledilcev prek API-ja, zato je izvoz edina pot. Privzeto se uvozijo samo
vzajemni računi (sledita drug drugemu) in seznam bližnjih prijateljev. Podvojene osebe se združijo
po telefonski številki, imenu ali IG računu; IG račun lahko ročno povežeš z obstoječim kontaktom
(»To je že …«).

### 2. Pregled in vprašalnik

Vsaka nova oseba pride v **Pregled**. Možnosti: *Oceni* (vprašalnik, ~20 s), *Samo znanec* (krog 5
brez vprašanj), *Ne vzdržujem* (brez opomnikov) ali *Kasneje*.

Vprašalnik (9 vprašanj z enim dotikom + 2 neobvezni):

1. Kdo je oseba zate? (prijatelj, družina, partner, posel, mentor, znanec)
2. Kako blizu ti je danes? (1–5)
3. Kako se počutiš po druženju? (izčrpano … napolnjeno) → **sentiment**
4. Ob treh zjutraj si v stiski. Je to nekdo, ki ga pokličeš? → **zaupanje**
5. Kdo se navadno javi prvi? → **vzajemnost**
6. Te navdihuje ali ti pomaga rasti?
7. Kaj si želiš s tem odnosom? (poglobiti, ohraniti, zmanjšati)
8. Kdaj je bil vajin zadnji pravi stik?
9. Kako daleč živi?
10. Kaj vaju povezuje? (kava, hrana, izhodi, šport, kultura, potovanja, posel, igre)
11. Rojstni dan

### 3. Rang in krog

**Rang 0–100** = bližina (35) + zaupanje (20) + energija (20) + vzajemnost (10) + rast (10)
+ vrsta odnosa (−5 … +15) + tvoja želja (−10 … +5).

| Krog | Ime | Rang | Dunbar | Osnovni ritem | Največ |
| --- | --- | --- | --- | --- | --- |
| 1 | Notranji krog | 80+ | 5 | vsak teden | izlet ali dopust |
| 2 | Bližnji | 62+ | 15 | vsaka 2 tedna | obisk pri tebi doma |
| 3 | Prijatelji | 45+ | 50 | vsak mesec | kosilo |
| 4 | Znanci | 28+ | 150 | vsake 3 mesece | kava, pijača |
| 5 | Širša mreža | <28 | 500 | vsakih 6 mesecev | sporočilo |

Varovala: partner je vedno v krogu 1; bližnja družina ne pade pod krog 3; nekdo, ki ga pokličeš ob treh
zjutraj in ti je blizu, je vsaj v krogu 2; komaj poznani ne morejo v kroge 1–3. Krog osebe lahko vedno
spremeniš ročno. Ocene po srečanjih (izčrpano / v redu / napolnjeno) sčasoma popravijo sentiment.

### 4. Pravila: kaj si kdo zasluži

Vsak krog ima pravila, ki jih urejaš v zavihku **Pravila**: ritem stika, najvišje dejanje,
rojstni dan (sporočilo, klic, darilo, praznovanje), pomoč v stiski in koliko časa mu namenjaš.
Sentiment in želja pravila premakneta:

| Ko | Stopnja | Pogostost |
| --- | --- | --- |
| Napolnjuje | +1 | pogosteje |
| Izčrpava | −2, brez obiskov doma in dopustov, + meje | redkeje |
| Želiš poglobiti | +1 | pogosteje |
| Želiš zmanjšati | −1 | redkeje |
| Živi drugje / v tujini | enako | srečanja v živo 2× / 4× redkeje |

Lestvica dejanj: sporočilo → klic → kava, pijača, aktivnost → kosilo → večerja → obisk pri tebi →
izlet ali dopust. Vsako dejanje ima svoj ritem (npr. v krogu 2: sporočilo vsaka 2 tedna, kava vsakih
6 tednov, večerja vsake 3 mesece). Večje dejanje šteje tudi kot manjše.

### 5. Opomniki

* **Danes**: seznam ljudi na vrsti, razvrščen po krogu, zamudi, sentimentu in želji (privzeto 5 na dan),
  rojstni dnevi in opomnik za darilo 7 dni prej. Gumbi za klic, SMS, WhatsApp in Instagram s
  pripravljenim besedilom.
* **Obvestila**: na Androidu po namestitvi tudi v ozadju (Periodic Background Sync); na iPhonu ko je
  aplikacija dodana na začetni zaslon in odprta.
* **Koledar (.ics)**: najzanesljivejše na vseh telefonih. Načrt za 30 dni, rojstni dnevi (letno) in
  dnevni opomnik ob izbrani uri.

## Zagon

```bash
cd krog
npm install
npm run dev        # razvoj na http://localhost:5180
npm test           # testi logike (uvoz, krogi, urnik, koledar)
npm run build      # produkcija v dist/
```

## Objava na telefon

Aplikacija je statična, zato jo lahko gostiš kjerkoli s HTTPS (obvezno za PWA):

* **Netlify Drop**: `npm run build`, nato povleci mapo `dist` na app.netlify.com/drop.
* **Vercel / Cloudflare Pages**: koren `krog`, ukaz `npm run build`, izhod `dist`.
* **GitHub Pages** (pripravljeno v `.github/workflows/krog-pages.yml`):
  1. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
     Za zaseben repozitorij to zahteva GitHub Pro, sicer mora biti repozitorij javen.
  2. Združi to vejo v `main` (ali v zavihku Actions ročno poženi »Friends na GitHub Pages«).
  3. Aplikacija bo na `https://mitjagodnic.github.io/Prijatelji/`.
     Stran je javno dostopna, tvoji podatki pa ostanejo v telefonu, zato jih nihče drug ne vidi.

Na telefonu odpri naslov in izberi **Dodaj na začetni zaslon** (iPhone: Deli → Dodaj na začetni zaslon).

`npm run build:embed` zgradi en sam HTML (`dist-embed/krog-predogled.html`) za hiter predogled brez
gostovanja; v njem ni obvestil, service workerja in prenosov.

## Struktura

```
src/
  logic/      rules.ts (pravila, dejanja), scoring.ts (rang, krog, profil),
              schedule.ts (kdo je na vrsti, načrt), questions.ts, templates.ts, ics.ts
  import/     vcard.ts, instagram.ts, merge.ts
  screens/    Today, Review, Questionnaire, People, PersonSheet, Rules, More, Actions
  components/ Rings (diagram krogov), Deserve (kaj si zasluži), bits
public/sw.js  service worker (offline + dnevna obvestila)
```

## Omejitve in naslednji koraki

* Prava push obvestila ob točni uri na iPhonu zahtevajo majhen strežnik (Web Push). Service worker
  že posluša `push`, manjka strežnik, ki bi pošiljal.
* Sinhronizacija med napravami: zdaj prek izvoza in uvoza varnostne kopije.
