# PROIECT — „Ofertare SCV 3” (`scv/oferta3/`)

Scris de arhitect, 1 ian. 2027. După el lucrează constructorii. Nu conține date private; exemplele cu cifre sunt inventate.
**[V]** = verificat de mine azi (în cod, în baza de date sau prin probă) · **[P]** = presupunere, de confirmat.
Cuvintele tehnice de aici sunt pentru constructori; pe ecran nu apar.

## 0. Pe scurt: deciziile

1. **Fără unelte de build.** Fișiere JavaScript simple, încărcate pe rând de `index.html`; fiecare pune un singur nume în `window.O3` și merge și în Node, la teste — cum sunt azi `imp.js`, `wb.js` și `motor.js`. GitHub Pages le servește direct; nimic de instalat.
2. **Spațiu propriu în cont.** Aplicația nouă scrie doar în `app = 'oferta3'`, normele stau în `app = 'deviz'`, iar din `app = 'oferta'` (aplicația de azi) doar citește. Aplicația în folosință nu e atinsă nici ca fișiere, nici ca date.
3. **Prețul stă scris în ofertă** și nu se schimbă singur. Norme noi, motor nou sau tarif nou ⇒ doar o propunere „Vezi diferența / Aplică”.
4. **Normele Deviz**: ~30 de bucăți în cont, păstrate comprimat pe aparat (IndexedDB), cu versiune pe catalog și pe bucată.
5. **Motorul lucrează într-un fir separat** (Web Worker), pe loturi, cu indexul pregătit o dată pe aparat și păstrat.
6. **Depozit nou pe aparat (IndexedDB)** în locul `localStorage`: altfel nu se poate porni fără internet cu oferte de 1.000 de rânduri (azi aplicația ține pe aparat doar ce nu s-a trimis și nu pornește fără internet [V]).
7. **Ofertele vechi** se arată prin `vechi.js` (socoteala veche, copiată întocmai), se scriu în forma nouă abia la prima schimbare, iar documentul vechi rămâne neatins.
8. **Excel 1:1**: fișierul primit se păstrează (aparat + cont) și pachetul `excel/` scrie prețurile în el, pe loc.

## 1. Modulele

```
scv/oferta3/
  index.html, manifest, icoane   pagina: doar încarcă fișierele, fără cod în ea (aceeași politică de securitate ca azi)
  porneste.js                    pornirea: cont → documente → norme → primul ecran
  sw.js                          lucrul fără internet, doar pentru oferta3 (scv/sw.js rămâne neatins până la înlocuire)
  motor.js, echivalente.json, test/   [ALT PACHET, în lucru] Motor3: potrivirea rând ↔ normă
  excel/                              [ALT PACHET, în lucru] cititorul de liste, scrisul în fișierul primit, foaia OFERTA, proba 1:1
  lucrator.js                    firul separat: ține normele și indexul, rulează Motor3 pe loturi de 50 de rânduri
  date/depozit.js     O3.depozit    IndexedDB: documente, coada de trimis, bucăți de norme, fișiere primite, indexul
  date/sinc.js        O3.sinc       cont ↔ aparat: aduce, trimite, împacă telefonul cu laptopul, merge fără internet
  date/catalog.js     O3.catalog    versiunea normelor, aducerea și verificarea bucăților
  date/potrivire.js   O3.potrivire  singura ușă către motor; traduce răspunsul lui în starea rândului
  date/reguli.js      O3.reguli     „verificat de tine”: ține, adaugă, șterge regulile lui
  date/oferta.js      O3.oferta     forma ofertei, creare, rânduri, capitole, „nu ofertez”, ștergere, copii înainte de schimbări mari
  date/calcul.js      O3.calcul     socoteli pure: preț, valoare, totaluri, ordinea după bani, procente
  date/vechi.js       O3.vechi      ofertă veche → formă nouă, cu aceleași sume (pur)
  date/domenii.js     O3.domenii    felul lucrării pe fiecare rând, pentru „Ce ofertez” (pur)
  date/spre-excel.js  O3.spreExcel  leagă oferta de pachetul excel/: ce rânduri, ce prețuri, în ce fișier
  ecrane/ui.js, texte-a.js, stil.css, e-lista.js, e-noua.js, e-setari.js            piese comune, prima pagină, ofertă nouă, setări
  ecrane/texte-b.js, stil-oferta.css, e-oferta.js, e-dovada.js, e-bani.js, e-ce.js, e-excel.js, e-intreaba.js
plans/qa3/<pachet>/              testele celorlalte pachete (nu ajung pe Pages); numai date inventate
```

Reguli între module: ecrane → date → motor. Ecranele nu ating direct baza de date, IndexedDB sau motorul. Modulele „pure” nu au ecran și
nici rețea, deci se testează în Node. Toate cuvintele de pe ecran stau în `texte-*.js`. Din `scv/lib` se folosesc, neschimbate: `scv.js`
(intrarea în cont, fereastra „Cont”, „Copii automate”, trimiterea fișierului pe telefon, împăcarea a trei versiuni), `ui.css`, fonturile, iconițele, bibliotecile.

**Contractul cu motorul** (citit din `motor.js` 3.0.0 [V]): `Motor3.construiesteIndex(norme)`; `Motor3.potriveste({cod, den, um, cant}, index, reguli)` →
`{stare: sigur | verificat | fara, norma {sym, den, um, ore, meserii}, factor, ore_pe_unitate, de_ce, variante[≤5] {sym, den, um, ore},
banda {min, mediana, max, n, unde}, motiv_fara, sursa}`; `reguli = {utilizator: {cheie: {sym, ore, factor}}, verificate, tipare}`, `cheie = Motor3.cheieRegula(den, um)`.

| Ce dă motorul | Ce scrie pe ecran | Starea rândului (`s`) |
|---|---|---|
| `sigur`, `sursa ≠ utilizator` | sigur | `sigur` |
| `verificat` | de verificat | `verif` |
| `sigur`, `sursa = utilizator` (regula lui) sau „E bine” apăsat de el | verificat de tine | `tu` |
| `fara` + `motiv_fara` | fără preț + motivul pe înțeles | `fara` |

Cer motorului, ca să iasă C6 (vezi 7): a) cel mult 1,2 ms pe rând pe laptop; b) indexul dat și luat înapoi ca obiect simplu (tablouri de numere și
texte), ca să-l păstrez în IndexedDB; c) memorie sub ~150 MB; d) același rezultat la aceleași date (fără întâmplare), `versiune` schimbată la orice schimbare de reguli.

**Contractul cu pachetul `excel/`** [P, de confirmat cu constructorul lui]: `IMP.readFile({name, data})` și `IMP.readText(text)` → tabele cu `cols`,
`headerRow`, `items[{cod, den, um, cant, pret, cap0, sheet, row}]` (ca azi); `WB.scan / plan / fill` (ca azi) + trecerea completă `.xls/.ods/.csv → .xlsx`,
proba 1:1 (`{identice, preturiScrise, diferente[]}`) și numărul căsuțelor de preț cu formulă; `OFX.exportOffer / exportShort` (primesc `proj` în forma de azi).

## 2. Datele

### 2.1 În cont (tabelul `docs`: owner, app, path, data, updated_at)

| app | path | ce ține | cine scrie |
|---|---|---|---|
| `deviz` | `manifest` | `{v, facut, n, bucati: [{p, n, sr, vb}], ajutoare: [{p, vb}]}` | șeful de echipă, din arhiva privată |
| `deviz` | `c/000` … | `{vb, norme: [[ref, simbol, denumire, um, colecție, ore, meserii, utilaje], …]}`, ~2.500 de norme | la fel |
| `deviz` | `x/verificate`, `x/tipare` | ajutoarele motorului (potrivirile verificate de mână), dacă motorul le cere | la fel |
| `oferta3` | `index` | lista ofertelor: `{id, client, lucrare, suma, data, stare, fel, upd, vechi?}` + cele șterse | aplicația |
| `oferta3` | `o/<id>` | oferta, forma 4 (vezi 2.4) | aplicația |
| `oferta3` | `f/<id>/<n>/<k>` | fișierul primit, neschimbat, în bucăți de cel mult 700 KB | aplicația, o singură dată |
| `oferta3` | `copie/<id>` | oferta dinaintea ultimei schimbări mari | aplicația |
| `oferta3` | `reguli`, `setari` | confirmările lui; tariful pe oră, firma, TVA, ce lucrări face de obicei | aplicația |
| `oferta` | `index`, `p/<id>`, `firma` | ofertele și datele de azi (7 oferte [V]) | nimeni din aplicația nouă: **doar citire** |

Restul documentelor de azi (`catalog`, `catalog0`, `hist`, `norme`, `produse`, `ref`, `ref2` [V]) rămân în cont, necitite.

Schimbări în baza de date (le face șeful de echipă, cu copie în `bak.docs_copii`; aplicația nu le poate face):
- **B1** coloana `app` primește azi doar `prezenta` și `oferta` [V] → se adaugă `oferta3` și `deviz`.
- **B2** copia zilnică automată (`docs_keep_history` [V]: o copie pe zi, la prima schimbare; curăță după 180 de zile doar `oferta`):
  fără copii pentru `deviz`, `f/…` și `copie/…`; curățarea și pentru `oferta3`.
- **B3** normele se încarcă în `deviz` direct pe server, din `bak.deviz_norme` (doar cele cu ore: 72.777 [V]), în ordinea simbolului.
  Așa nu trec prin repo și nu e nevoie de nicio cheie. `sr` = suma numerelor interne din bucată, `vb` = versiunea bucății.
- **B4** se închide tabelul de tranzit folosit la citirea normelor (nu mai e nevoie de el).

### 2.2 Pe aparat (IndexedDB „scv-oferta3”)

`doc` (documentele contului, cu data de pe server și versiunea de bază pentru împăcare) · `coada` (ce nu s-a trimis încă) ·
`norme` (bucățile, comprimate cu gzip-ul din browser: ~2 MB în loc de ~23 MB [V, măsurat pe arhivă]) · `index` (indexul motorului, pe perechea
versiune de norme + versiune de motor) · `fisier` (fișierele primite) · `meta`. Se cere telefonului păstrare durabilă (`navigator.storage.persist`).
La pornire, dacă nimeni nu e intrat în cont, tot depozitul se șterge: datele private nu rămân pe un aparat din care s-a ieșit.

### 2.3 Normele: de la cont la motor

1. La pornire, cu internet: se citește doar `deviz/manifest` (câțiva KB). Versiunea de pe aparat e aceeași ⇒ gata.
2. Altfel se aduc numai bucățile cu `vb` schimbat, câte 4 deodată, cu „Se aduc normele Deviz: 14 din 30”. Fiecare bucată se verifică (`vb`, număr de norme, `sr`) și se scrie alături de cea veche; când sunt toate, aparatul trece pe versiunea nouă și le șterge pe cele vechi.
3. `lucrator.js` citește bucățile din IndexedDB (nu trec prin pagină), ia indexul păstrat sau îl pregătește o dată și îl păstrează.
4. Prețuri se pun numai cu o versiune întreagă de norme. Până atunci ofertele se văd și se pot scrie de mână; fără internet merge cu ce e pe aparat.
5. Oferta ține minte versiunea de norme (`cat`) și de motor (`mot`) cu care i s-au pus prețurile. La altă versiune nu se schimbă nimic singur: la ofertele în lucru apare propunerea „Am prețuri noi din Deviz pentru N poziții”, numai pentru rândurile neverificate de el.

### 2.4 Oferta, forma 4

```
{ v: 4, id, fel: "lista" | "randuri" | "capitole", din: "p/<id>"?,       // din = venită din aplicația veche
  proj: { …aceleași câmpuri ca azi: beneficiar, santier, nrOferta, data, stare, tva, avans, garantie, valab, termen, nuInclude… },
  tarif: 62.5, cat: 3, mot: "3.0.0",                  // lei pe oră al ACESTEI oferte; versiunile cu care s-au pus prețurile
  cap: [ { id, nume, suma?, nu? } ],                  // capitolele, în ordinea ofertei; suma = scrisă de el
  r:   [ { id, c, den, um, q, cod?,                   // textul EXACT din listă; q = cantitatea; c = capitolul
           loc: { f, foaie, rand }?,                  // locul din fișierul primit (pentru Excel 1:1)
           p: 53.13,                                  // prețul pe unitate din ofertă; 0 = fără preț
           s: "sigur" | "verif" | "tu" | "mana" | "estim" | "vechi" | "fara",
           n: { sym, ore, f, o }?,                    // norma: simbol, ore, factor de unitate, ore pe unitatea din listă
           m: "titlu | suma_globala | doar_material | alta_meserie | transport_organizare | fara_norma"?,
           est: { oameni, zile }?, nu: 1?, dom?, intrebat? } ],
  fis: [ { id, nume, fel, marime, foi: { <foaie>: { hr, cols, titlu } } } ] }
```

Socoteala (în `calcul.js`, un singur loc): preț din normă `p = rotunjit la ban(n.o × tarif)`; valoarea rândului `= rotunjit(q × p)`;
capitol `= suma scrisă de el, altfel adunarea rândurilor ofertate`; total `= adunarea capitolelor`; TVA separat. Rotunjirea e cea de azi (`OF.r2`).
`proj` rămâne în forma de azi ca foaia OFERTA (`export.js`) să meargă fără traduceri. Numărul ofertei se dă ca azi (nu se repetă pe două aparate).
„Verificat din bani” = valoarea rândurilor cu `s` ∈ {tu, mana, estim} ÷ valoarea tuturor rândurilor ofertate cu preț.

### 2.5 Ofertele vechi, fără să li se schimbe sumele

- `vechi.js` copiază întocmai din `app.js` socoteala de azi (`normSt`, `rowInfo`, `rowPu`, `totals`, `effPrices`, `restFit` [V, citite]) și dă: rânduri cu prețul care ajungea la client (`s: "vechi"`), capitole cu `suma` pusă doar unde adunarea rândurilor nu dă la ban suma veche.
- La prima pornire se citesc o dată `oferta/index`, `oferta/p/*`, `oferta/firma` și se scriu numai `oferta3/index` (cu sumele) și `oferta3/setari` (tariful pe oră = ținta lui pe zi de om ÷ 8, cum socotește aplicația de azi [V]; îl vede și îl confirmă în Setări).
- O ofertă veche deschisă se transformă în memorie; se scrie ca `o/<id>` abia când schimbă ceva la ea. `oferta/p/<id>` nu se atinge niciodată.
- La o ofertă veche în lucru: „Pune prețuri din Deviz cu motorul nou” e o propunere, cu diferența pe ecran; sumele rămân până apasă „Aplică”.

### 2.6 Confirmările lui („verificat de tine”)

- Pe rând: `s: "tu"` + norma aleasă. Pe tot contul: documentul `reguli` = `{v: 1, r: {<cheie>: {sym, ore (pe unitatea din listă), factor, text, la, din}}}`, cu cheia dată de motor. Se dă motorului ca `reguli.utilizator`; motorul o aplică singur la listele următoare. Telefonul și laptopul se împacă pe fiecare cheie.
- „E bine” sau alegerea altei norme: se aplică tuturor rândurilor cu același text din ofertă și devine regulă. Alegerea unei variante = regulă de probă dată motorului, ca el să socotească factorul de unitate; factorul nu se socotește în ecran.
- Setări → „Ce am verificat eu”: lista regulilor, cu ștergere. O regulă a cărei normă nu mai e în catalog nu se aplică; rândul trece la „de verificat”.

### 2.7 Copii de siguranță

1. Orice schimbare se scrie întâi pe aparat, apoi în cont; scrierea în cont merge doar dacă acolo e versiunea știută, altfel se împacă (ca azi).
2. Baza de date ține singură copia zilnică a fiecărui document (după B2 și pentru `oferta3`) → ecranul „Copii automate” din `scv.js`, folosit ca atare.
3. Înaintea unei **schimbări mari** (prețuri puse sau aplicate pe mai multe rânduri, „Ce ofertez”, alt tarif, listă adăugată, ștergere, trecerea din forma veche) se scrie `copie/<id>`; în ofertă, „Copii de siguranță” → „Pune înapoi”. După orice ștergere sau schimbare: „Anulează”, 8 secunde.
4. Ștergerea unei oferte e „moale”: 30 de zile stă în Setări → „Oferte șterse”. Scrierile echipei în cont: cu copie în `bak.docs_copii`.

## 3. Ecranele

Reguli pentru toate (aceleași pe care le măsoară arbitrul): orice se poate apăsa are cel puțin 44 × 44 px; câmpurile au text de 16 px și
înălțime de 44 px; pe telefon nimic nu se derulează pe lățime (nici șirurile de filtre: încap pe un rând sau trec pe două); starea se arată
cu semn și cuvânt, nu doar culoare; o singură culoare de accent (bleumarinul de azi), linii subțiri, fără umbre și fără „pastile” peste tot;
cel mult trei butoane mari pe ecran, restul la „⋯”. Stilul de bază rămâne cel ales de el (`ui.css`, fontul de azi).

**E1. Prima pagină — „Oferte”.** Sus: căsuța „Caută după client sau lucrare” și butonul mare „Ofertă nouă”. Dedesubt lista, cea mai nouă sus:
client (îngroșat), lucrare, suma fără TVA, data, starea (în lucru / trimisă / câștigată / pierdută) și „⋯” (Copiază, Schimbă starea, Șterge).
Patru filtre de stare, pe un rând. Jos doar „Oferte” și „Setări”. Pe laptop lista e tabel și un fișier se poate trage oriunde pe pagină.

**E2. „Ofertă nouă”** (foaie de jos; pe laptop fereastră mică). Trei butoane mari, fiecare cu un rând de lămurire:
„Am o listă (Excel, PDF)” — deschide direct alegerea fișierului · „Scriu eu rândurile” · „Sume pe capitole”. Mic, dedesubt: „Copiază o ofertă”.

**E3. Ecranul ofertei.**
- Sus: ←, „Client” și „Lucrare” (două căsuțe; la o listă, lucrarea vine din numele fișierului), „salvat ✓”, „⋯”.
- Un rând de rezumat: „Total fără TVA 84.320 lei · 412 din 450 de poziții au preț · ai verificat 64% din bani”.
- Filtre, fiecare cu numărul lui: **Toate · De verificat · Fără preț · Nu ofertez**.
- Tabelul, în ordinea din listă, cu capitolele listei ca rânduri îngroșate (cu suma lor; se pot strânge).
  Laptop: Nr. | Denumire | UM | Cantitate | Preț | Valoare | stare, cu capul de tabel lipit sus.
  Telefon: fiecare poziție pe două rânduri — sus denumirea, jos „12 buc × 53,13 = 637,56 lei” și starea.
- Stările: sigur · de verificat · verificat de tine · pus de tine · estimarea ta · fără preț (cu motivul) · nu ofertez (tăiat).
- Jos, fix: **„Verifică după bani” · „Ce ofertez” · „Descarcă Excel”**. La „⋯”: Adaugă rânduri · Adaugă o listă · Întreabă proiectantul ·
  Antet și condiții · Tariful acestei oferte · Copii de siguranță · Șterge oferta.
- Felul „Scriu eu rândurile”: o casetă mare „Scrie lucrările, câte una pe rând — ex.: montaj lavoar 3 buc” + „Pune în ofertă”. Merge și dictat de la
  tastatura telefonului. Rândurile se despart singure (cititorul de azi face asta [V]) și primesc preț din Deviz; un preț scris de el în rând rămâne „pus de tine”.
- Felul „Sume pe capitole”: capitolele obișnuite (Instalații sanitare, Instalații termice, Ventilație, Climatizare, Hidranți, Canalizare), fiecare
  cu căsuța „lei”; completează doar ce ofertează; „Alt capitol”.

**E4. „Dovada prețului”** (atinge un rând; pe telefon foaie pe tot ecranul, pe laptop panou în dreapta, cu tabelul la vedere). De sus în jos:
1. rândul din listă, cu textul întreg, cantitatea și unitatea; 2. imediat sub el norma Deviz: codul, textul, unitatea ei;
3. orele din normă și meseriile din rețetă; 4. calculul: „0,85 ore × 62,50 lei pe oră = 53,13 lei pe buc · × 12 buc = 637,56 lei”, iar la unități diferite
„norma e pe 100 m, lista ta pe m: împărțit la 100”; 5. cât de sigur e și de ce, într-o propoziție; 6. față de normele surori: o linie de la cea mai mică la
cea mai mare, cu un punct la norma aleasă și cuvântul **în bandă / sub / peste** (ori „singura normă de felul ei”); 7. variante: până la 5 alte norme
(cod, text, ore, preț) — atinge una și devine norma rândului.
Butoane: **„E bine” · „Nu ofertez” · „Caută altă normă”** (scrie două-trei cuvinte, primește norme din Deviz).
La un rând fără preț: motivul pe înțeles + normele cele mai apropiate, la o atingere. La o **sumă pe tot** (ans, sistem, lot) apare ajutorul
„Socotește tu: [2] oameni × [3] zile × 8 ore × 62,50 lei = 3.000 lei” + „Pune prețul”; rândul e marcat **„estimarea ta”** și nu se numără la prețuri puse automat.

**E5. „Verifică după bani”.** Sus bara „Ai verificat 64% din bani · 41 din 412 poziții”. Pe ecran UN singur rând — cel mai scump neverificat — cu
dovada lui și trei butoane mari: „E bine” · „Altă normă” · „Nu ofertez”; apoi vine singur următorul. Rândurile cu același text se verifică o dată
(„+3 rânduri la fel”). „Înapoi” la rândul dinainte; iese oricând, ce a verificat rămâne. Laptop: lista după bani în stânga (valoare, procent adunat),
dovada în dreapta; Enter = „E bine”.

**E6. „Ce ofertez din listă”.** Apare singur după o listă cu mai multe feluri de lucrări și oricând din butonul de jos. Câteva grupe — întâi cum e
împărțită lista (foi, capitole), altfel după felul lucrării (Sanitare, Termice, Ventilație, Climatizare, Hidranți, Gaze, Canalizare, Electrice, Altele) —
fiecare cu comutator, număr de poziții, sumă și butonul „Doar asta”. Jos „Gata”. Ce oprește rămâne în listă și în Excel, fără preț.

**E7. „Descarcă Excel”.** Cel mult trei alegeri: „Lista primită, cu prețurile mele” (aleasă din start când oferta vine dintr-un fișier) · „Oferta mea cu
antet” · „Ofertă scurtă”. Sub ele: „Scriu prețul în coloana E — Preț unitar manoperă” (cu „Schimbă”), „Verificat: 914 căsuțe identice · 412 prețuri scrise”,
câte poziții rămân fără preț și, doar dacă e cazul, întrebarea despre căsuțele de preț cu formule. Butonul „Descarcă” (pe telefon deschide „Trimite”).
Dacă proba 1:1 găsește o diferență, descărcarea se oprește și se arată unde. La fișiere în format vechi: „rândurile și textele sunt aceleași, aspectul e simplificat”.

**E8. Ștergerea unei oferte.** „⋯” → „Șterge” → foaie „Ștergi oferta «client – lucrare», 84.320 lei?” cu „Da, șterge” (roșu, jos) și „Nu”.
Apoi „Am șters. Anulează” 8 secunde și 30 de zile în „Oferte șterse”.

**E9. „Întreabă proiectantul”** (din „⋯” și de deasupra filtrului „Fără preț”). O atingere adună pozițiile fără preț și pe cele bifate de el într-un mesaj scurt,
pe care îl poate corecta: „Bună ziua, la lista … am câteva neclarități: 1) rd. 47, «…»: ce mărime? …”. Butoane: „Copiază” și „Trimite” (WhatsApp, e-mail —
le alege și trimite el; aplicația doar pregătește textul). Rândurile rămân însemnate „întrebat”, cu data.

**E10. Setări.** „Tariful meu pe oră” (cu propoziția: prețul = orele din norma Deviz × tariful), datele firmei pentru antet, TVA,
„Normele Deviz de pe acest telefon: 72.777, la zi ✓”, „Ce am verificat eu”, „Oferte șterse”, „Copii automate”, Cont.

### Cele 8 sarcini din C4 și numărul-țintă de atingeri

Se numără ca arbitrul: o apăsare = 1, un câmp completat = 1; tastatul nu se numără. Țintele sunt aceleași pe telefon și pe laptop
(pe laptop ies mai puține cu Enter și cu fișierul tras pe pagină). „Azi” = aplicația veche, măsurată la runda R0 [V].

| Sarcina | Drumul | Țintă telefon | Țintă laptop | Azi |
|---|---|---|---|---|
| 1. Excel → prețuri → Excel | Ofertă nouă · Am o listă · (Continuă, doar la listă amestecată) · Client · Lucrare · Descarcă Excel · Descarcă | 7 | 7 | 11 |
| 2. De mână, 5 rânduri | Ofertă nouă · Scriu eu rândurile · scrie rândurile în casetă · Pune în ofertă · Client · Lucrare | 8 (6 dintr-o dată) | 8 | 30 |
| 3. Pe capitole (3 capitole) | Ofertă nouă · Sume pe capitole · trei sume · Client · Lucrare | 7 | 7 | 18 |
| 4. „Nu ofertez” pe o poziție | atinge rândul · Nu ofertez | 2 | 2 | 3 |
| 5. Doar ventilația | de la zero: Ofertă nouă · Am o listă · „Doar asta” la Ventilație · Continuă · Client · Lucrare; într-o ofertă deschisă: Ce ofertez · Doar asta · Gata | 6 (3) | 6 (3) | 13 |
| 6. Altă normă din variante | atinge rândul · atinge varianta (cu „Anulează”) | 2 | 2 | 9, nereușit |
| 7. Șterg o ofertă | ⋯ · Șterge · Da, șterge | 3 | 3 | 3 |
| 8. Găsesc o ofertă după client | căsuța de căutare · scrie · atinge oferta | 3 | 3 | 3 |

## 4. Ce se păstrează din aplicația de azi și ce se rescrie

| Ce | Hotărârea | De ce |
|---|---|---|
| `imp.js` (cititorul de liste) | **se păstrează** (copie în `excel/`, cu reparațiile pachetului) | 1.246 de rânduri; citește Excel, .ods, .csv, PDF, Word și text scris; merge în Node; nu depinde de restul aplicației. Proba mea pe cele 10 fișiere din `exemple/`: toate citite, 12–838 de poziții, sub 0,6 s [V]. De reparat: coloana de preț a clientului nevăzută la unele `.xls` (cercetare, P4). |
| `wb.js` (prețurile în fișierul primit) | **se păstrează** pentru `.xlsx/.xlsm` | Schimbă numai căsuțele de preț; restul fișierului nu e atins. Proba mea pe 7 fișiere `.xlsx`: toate textele identice, în afara celor două titluri de coloană adăugate când lista nu are coloană de preț [V]. De reparat: căsuțele de preț cu formulă sunt sărite pe tăcute (la un fișier s-au scris 318 prețuri din 838 [V]). |
| `wb.js` la `.xls/.ods/.csv` | **se schimbă** | Azi face un fișier nou doar din pozițiile recunoscute: la cele 3 `.xls` probate, aproape toate textele sunt la altă adresă și o foaie lipsește [V] ⇒ pică C5. Drumul nou: trecere completă în `.xlsx`, apoi aceeași scriere pe loc (cercetare, P3). |
| `export.js` (foaia OFERTA) | **se păstrează** | E foaia lui; are probe de Excel recalculat. Primește `proj` în forma de azi. |
| `scv.js`, `ui.css`, fonturi, iconițe, biblioteci | **se folosesc ca atare** | Intrarea în cont, „Cont”, „Copii automate”, împăcarea versiunilor, trimiterea fișierului pe telefon sunt bune și comune cu Prezența. |
| Ideile bune din `app.js` | **se păstrează ca idei**, scrise din nou | oferta salvată nu se schimbă singură (propunere + „Aplică”); ștergere care nu „învie” de pe celălalt aparat; numere de rând care nu se pot nimeri la fel pe două aparate; curățarea caracterelor pe care baza de date le refuză; „Anulează”. |
| `app.js` (ecranele) | **se rescrie** | 1.453 de rânduri foarte lungi într-un singur fișier, legate de prețurile proprii, piață și liste la care s-a renunțat; drumurile au 11–30 de atingeri. |
| `core.js` (potrivirea pe familii), `nomen.json` | **se înlocuiesc** cu `motor.js` | Potrivea doar ce era într-o listă făcută de mână; motorul nou caută în toate normele cu ore. |
| Păstrarea pe aparat din `scv.js` (`SCV.store`) | **se scrie din nou** în `sinc.js`, după același algoritm | Ține pe aparat în `localStorage` (mic) și, la documente mari, doar ce nu s-a trimis; fără internet nu pornește [V]. |
| Prețurile proprii, piața, adaosul, rotunjirea, „condițiile de lucru”, „alt total”, verificarea „lucrări uitate” | **nu se mai regăsesc** | Cerința e „doar Deviz, simplu”. Pârghia lui rămâne tariful pe oră al ofertei (întrebarea 2 din 7). Ofertele vechi își țin sumele. |

## 5. Planul de teste, pe criteriile din ARBITRAJ.md

Unde: `plans/qa3/`. Module pure: `node --test`. Ecrane: Playwright (Chromium și WebKit × telefon 390×844 și laptop 1280×800), cu Supabase-ul fals din
`plans/qa` (lărgit) și date inventate. Măsurătorile pe bancul privat citesc din `/home/claude/banc` și se sar singure dacă bancul lipsește.

| Criteriu | Testul automat | Ce dovedește |
|---|---|---|
| C1 | `banc/acoperire` | pe listele la vedere: câte poziții (numărate de banc, nu de aplicație) au preț pus automat; „sigur” și „de verificat” separat; pragul 90; la fel pe oferta în lucru. Pe ecran iese același număr ca din motor. |
| C2 | `banc/capcane`, `banc/unitati`, `calcul.test` | toate capcanele trec și niciuna nu iese „sigur” cu normă greșită; „100 m” față de „m”, „buc” față de „set”, metru față de mp; orice preț automat are normă și e exact ore × factor × tarif, la ban; fără normă ⇒ fără preț. |
| C3 | `ecrane/dovada`, `ecrane/bani` | pe 30 de prețuri la întâmplare: cele 7 elemente sunt pe ecran și egale cu datele; ordinea e după valoare; procentul e cel din formulă; confirmarea rămâne după reîncărcare și se vede pe al doilea aparat. |
| C4 | `ecrane/sarcini`, `texte.test` | cele 8 sarcini × 4 combinații, cu numărătorul de atingeri al arbitrului ≤ țintă; după fiecare pas: 44 px, 16 px, fără derulare pe lățime; niciun cuvânt din lista de jargon în `texte-*.js`; capturi la fiecare pas. |
| C5 | proba 1:1 din `excel/` + `ecrane/excel` | pe toate fișierele din banc: aceleași rânduri, aceeași ordine, aceleași texte (căsuță cu căsuță, cu doi cititori), prețurile scrise, totalurile recalculate de LibreOffice = sumele din aplicație, fișierul se deschide; din aplicație iese același fișier ca din pachet. |
| C6 | toată matricea; `ecrane/viteza`; `ecrane/fara-internet` | nicio eroare în consolă în nicio sarcină; 1.000 de poziții ≤ 3 s și ≤ 8 s cu procesorul încetinit de 4 ori; cu service worker-ul PORNIT: deschis o dată, apoi fără internet — listă, ofertă de mână cu prețuri, salvare la revenirea internetului. |
| C7 | `reguli.test`, `ecrane/invata`, `banc/echivalente` | confirm sau schimb norma → o listă nouă cu același text o primește singură, marcată „verificat de tine”; rămâne după reîncărcare și pe al doilea aparat; ștearsă, nu se mai aplică; setul de nume echivalente trece. |
| C8 | `scurgeri`, `cont-inchis`, `ecrane/copii`, `vechi.test` | în repo și în `docs/` nu e niciun text de normă din banc, niciun text din liste, niciun fișier de listă; fără parolă nu răspunde niciun tabel; înaintea unei schimbări mari există copia și „Pune înapoi” dă același document; ștergerea cere trei apăsări și se poate anula; toate ofertele existente dau aceleași sume la ban ca aplicația veche (rulată alături, ca martor). |

## 6. Ordinea de construcție: pachete fără suprapuneri

Pasul 0 deschide drumul; pachetele 1–7 merg în paralel, pe contractele din 1 și 2, cu datele de probă din P0; pasul 8 e al șefului de echipă.

| Pachet | Fișierele lui (numai ale lui) | Teste de acceptare |
|---|---|---|
| **P0. Baza și uneltele de probă** (șef + tester) | B1–B4 în cont; `plans/qa3/unelte/` (server local, Supabase fals lărgit, 60 de norme și 3 liste născocite, numărătorul de atingeri și măsurătorile arbitrului, un strat de date fals pentru ecrane) | fără parolă nu răspunde niciun tabel; normele din cont: 72.777, sumele de control ies; uneltele pornesc cu o singură comandă |
| **Motor** (în lucru) | `motor.js`, `echivalente.json`, `test/` | C1, C2, C7 pe banc; cele patru cereri din 1 |
| **Excel 1:1** (în lucru) | `excel/` | C5 pe toate fișierele din banc; contractul din 1 |
| **P1. Date: aparat și cont** | `date/depozit.js`, `date/sinc.js`, `date/catalog.js`, `sw.js` | pornire fără internet; două aparate schimbă aceeași ofertă și nu se pierde nimic; bucată căzută la jumătate → se reia; bucată stricată → refuzată; la ieșirea din cont depozitul e gol; oferta se aduce doar la deschidere |
| **P2. Ușa către motor** | `lucrator.js`, `date/potrivire.js` | aceleași rezultate ca motorul chemat direct; progres pe loturi; ecranul nu stă blocat peste 50 ms; indexul păstrat se reia sub 0,5 s; bugetul de timp din C6 |
| **P3. Oferta și socotelile** | `date/oferta.js`, `date/calcul.js`, `date/reguli.js`, `date/domenii.js`, `date/spre-excel.js` | totaluri la ban pe 1.000 de oferte născocite; ordinea și procentul „după bani”; învață și aplică regula; felul lucrării, comparat pe banc cu aplicația de azi; copia dinaintea schimbărilor mari |
| **P4. Ofertele vechi** | `date/vechi.js` | toate ofertele din cont + 30 născocite (sumă pe capitol, adaos, rotunjire, condiții, „nu ofertez”): aceleași sume la ban ca aplicația veche |
| **P5. Ecrane A** | `index.html`, `porneste.js`, manifest, `ecrane/ui.js`, `texte-a.js`, `stil.css`, `e-lista.js`, `e-noua.js`, `e-setari.js` | sarcinile 2, 3, 7, 8 în ținte; regulile de 44 px / 16 px / fără derulare; zero erori în consolă |
| **P6. Ecrane B** | `ecrane/texte-b.js`, `stil-oferta.css`, `e-oferta.js`, `e-dovada.js`, `e-bani.js`, `e-ce.js`, `e-excel.js`, `e-intreaba.js` | sarcinile 1, 4, 5, 6 în ținte; cele 7 elemente ale dovezii; „Verifică după bani”; ajutorul „oameni × zile”; mesajul pentru proiectant |
| **P7. Probe cap-coadă** (testeri) | `plans/qa3/ecrane/`, `plans/qa3/banc/`, `scurgeri`, `cont-inchis` | tot tabelul din 5, pe cele 4 combinații; raport în `runde/Rn/teste.md` |
| **P8. Integrare și înlocuire** (șef) | `docs/`, `scv/sw.js`, `scv/index.html` | numai după nota ≥ 9,9 și „da” de la Valentin; `test/` nu se publică; ofertele existente se deschid cu aceleași sume |

## 7. Riscuri și întrebări deschise

1. O problemă de siguranță a datelor, de închis înainte de arbitrajul C8 — descrisă în nota privată a echipei (nu în repo).
2. O a doua problemă de siguranță a datelor, care cere hotărârea lui Valentin — în nota privată a echipei.
3. **Viteza și memoria motorului** [V, măsurat azi în Node pe banc, versiunea 3.0.0 în lucru]: pregătirea indexului 5,8 s; 972 de rânduri în 3,6 s (3,7 ms pe rând); ~390 MB de memorie cu tot cu normele brute.
   Pentru C6 trebuie cam de trei ori mai repede, iar pe telefon memoria e un risc: de aici cererile a)–c) din 1. Pârghii de rezervă: două fire de lucru pe aparatele cu memorie multă; prețurile apar pe ecran pe măsură ce ies.
4. O întărire suplimentară a accesului la arhivă — în nota privată a echipei.
5. Până la B1 aplicația nouă nu poate scrie în contul adevărat; până atunci se lucrează pe Supabase-ul fals.
6. Loc în planul gratuit: 130 MB din 500 folosiți [V] (95 MB arhiva). Normele în `deviz` adaugă ~10 MB, fișierele primite ~0,3 MB de ofertă. De urmărit.
7. iPhone: Safari șterge datele unui site nefolosit 7 zile dacă aplicația nu e pusă pe ecranul principal ⇒ normele se aduc din nou (~2 MB). Lucrul fără internet pe Safari nu se poate dovedi automat (cercetare); rămâne proba pe telefonul lui.
8. Liste PDF sau Word nu au căsuțe: „1:1” înseamnă acolo un Excel nou cu rândurile citite. Arbitrii trebuie să spună dinainte ce fișiere intră la C5.
9. Cât merg amândouă aplicațiile, o ofertă schimbată în cea nouă nu se schimbă și în cea veche.
10. 90% doar din Deviz poate să nu iasă pe listele cu multe sume pe tot sau rânduri doar de material; se spune cu cifre, nu se coboară pragul pe ascuns.

Întrebări pentru Valentin (prin șeful de echipă):
1. La un rând din lista primită are voie să scrie el un preț, marcat „pus de tine”? (La ofertele de mână și pe capitole e nevoie oricum.)
2. Adaosul, rotunjirea și „condițiile de lucru” dispar ca butoane; în locul lor, tariful pe oră al fiecărei oferte. E bine așa?
3. Tariful pe oră de pornire = ținta lui pe zi de om ÷ 8. Confirmă cifra la prima deschidere?
4. La „Întreabă proiectantul”: vrea și o căsuță „lămurire” pe rând (ce a răspuns proiectantul), folosită la căutarea normei, fără să schimbe textul din Excel?
