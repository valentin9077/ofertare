# Cercetare — partea de APLICAȚIE (Cercetătorul 2)

Data: 1 ianuarie 2027. Pentru criteriile C3–C6 din `ARBITRAJ.md`. Nu conține date private (fișierele din banc apar doar ca F1…F13).

**Cum citești:** `[V]` = verificat azi în sursa de la link · `[T]` = testat de mine azi, în spațiul de lucru, cu bibliotecile din `scv/lib/vendor`
· `[N]` = neverificat azi (din cunoștințe generale; de confirmat înainte de a ne baza pe el).
Versiunile, licențele și datele bibliotecilor JS sunt citite azi din registrul npm `[V]`.

---

## 1. Excel „1:1” în browser

### 1.1 Ce face aplicația acum (`wb.js`, `imp.js`, `export.js`)

| Fișier | Ce face | Bun | De schimbat |
|---|---|---|---|
| `wb.js` (499 rânduri) | Pentru `.xlsx/.xlsm`: desface arhiva (JSZip), schimbă **numai** căsuțele de preț din foaia respectivă, închide la loc. Are propriul mic calculator de formule, scoate `calcChain`, cere recalculare la deschidere. | Este exact metoda corectă pentru 1:1 (restul fișierului nu e atins deloc). Notele sunt în română simplă. Se poate rula și în Node, la teste. | Pentru `.xls/.ods/.csv` face un fișier **nou** doar din pozițiile recunoscute (`rebuild`) → nu e 1:1 (vezi proba P2). Căsuțele de preț cu formulă sunt sărite (P5). |
| `imp.js` (1.246 rânduri) | Citește orice listă (SheetJS 0.20.3, pdf.js), găsește coloanele, marchează foi/rânduri ascunse, nu modifică fișierul citit. | Citirea `.xls` vechi merge; tratează numere românești, unități, foi ascunse. | Nu recunoaște coloana de preț când capul de tabel nu are titlu la „Denumire” (P4). |
| `export.js` (154 rânduri) | Face Excelul „în stilul SCV” cu ExcelJS (ofertă nouă, nu lista clientului). | Potrivit pentru ofertele scrise de mână / pe capitole. | ExcelJS are 948 KB și ultima versiune e din oct. 2023; de încărcat doar la nevoie (așa e și acum). |

### 1.2 Probe făcute azi pe bancul de probă `[T]`

13 fișiere (6 `.xls` + 7 `.xlsx`), preț de probă pus la fiecare poziție recunoscută, apoi fișierul rezultat recitit și comparat căsuță cu căsuță cu originalul.

| Probă | Rezultat |
|---|---|
| **P1.** `.xlsx` peticit pe loc cu `wb.js` (7 fișiere, până la 24 de foi și 14.373 de formule) | **0 căsuțe lipsă, 0 diferite**, toate formulele neschimbate; se deschid în openpyxl și LibreOffice; nicio formulă fără valoare păstrată. Sub 0,5 s pe fișier (Node). |
| **P2.** `.xls` cu metoda de acum („fișier nou”) — 3 fișiere | Din căsuțele originale lipsesc la adresa lor 31/185, 407/506, 634/914: titlurile, notele, celelalte coloane și foile nerecunoscute nu mai sunt. **Pică C5.** |
| **P3.** `.xls` cu metoda propusă: *conversie completă SheetJS → `.xlsx` → aceeași peticire `wb.js`* — 6 fișiere | **0 căsuțe lipsă, 0 diferite**; formulele, foile ascunse și numele definite păstrate (6 fișiere); celulele unite, lățimile de coloane și formatele de număr păstrate (verificat pe 3). Se pierd culorile, chenarele și fonturile (vezi 1.3). |
| **P3b.** Capcană găsită | SheetJS 0.20.3 scrie în `<col>` un atribut nestandard (`level="0"`) când citește cu `cellStyles` → openpyxl refuză fișierul (Excel: `[N]`). **Reparație verificată:** șterg `level` din `!cols`/`!rows` înainte de scriere → se deschide în openpyxl și LibreOffice. |
| **P4.** Coloana de preț a clientului | La 2 din cele 3 liste `.xls` din banc capul de tabel are „Preț unitar manoperă”, dar cititorul nu o vede (`pret: -1`, `headerRow: 0`) și prețurile ajung în **coloane adăugate la dreapta**. Cu aceeași chemare ca în `app.js`. |
| **P5.** Căsuțe de preț cu formulă | Sunt lăsate neatinse: într-un fișier 5 din 452, în altul **520 din 838 prețuri nu s-au scris**. Pentru C5 („prețurile sunt completate”) trebuie o regulă clară. |
| **P6.** Mărimea catalogului | Fișierul de norme al aplicației de acum: 5,1 MB → **0,5 MB gzip** (11%); citire `JSON.parse` 48 ms (Node). Un catalog de 10–25 MB ar avea cam 1–3 MB comprimat (estimare după același raport). |

### 1.3 Bibliotecile comparate

| Ce e | Link · licență · stare | Cum l-am folosi | Riscuri |
|---|---|---|---|
| **Peticire în arhivă (zip + XML)** cu JSZip | [jszip](https://www.npmjs.com/package/jszip) 3.10.2 (sept. 2026), MIT sau GPL-3 `[V]` | **Metoda de bază** pentru `.xlsx/.xlsm` — deja scrisă în `wb.js`, dovedită în P1. | Citirea XML cu expresii regulate e fragilă la fișiere neobișnuite (OOXML „strict”, `.xlsb`, fișiere cu parolă) `[N]` → de aceea verificarea automată din 1.4. |
| fflate (alternativă la JSZip) | [fflate](https://www.npmjs.com/package/fflate) 0.8.4 (dec. 2026), MIT `[V]` | Doar dacă JSZip se dovedește lent pe telefon. | Schimbare fără câștig dovedit; nu acum. |
| **SheetJS CE** | [docs](https://docs.sheetjs.com) · Apache-2.0 · 0.20.3 (npm `xlsx` a rămas la 0.18.5 din 2022; versiunile noi vin de pe serverul lor) `[V]` | **Citit** orice (inclusiv `.xls` BIFF8) și **conversia** `.xls → .xlsx` din P3. | Ediția gratuită nu păstrează aspectul: autorii spun că modificarea fișierelor existente e în ediția plătită [„Pro Edit”](https://git.sheetjs.com/sheetjs/sheetjs/issues/3214) `[V]`. `.xls` are limită de 256 coloane × 65.536 rânduri, iar depășirea se taie fără avertisment ([formate](https://git.sheetjs.com/sheetjs/docs.sheetjs.com/raw/branch/master/docz/docs/09-miscellany/01-formats.md)) `[V]`. Capcana P3b. |
| ExcelJS | [exceljs](https://www.npmjs.com/package/exceljs) 4.4.0 (oct. 2023), MIT; [670 de probleme deschise](https://github.com/exceljs/exceljs/issues) `[V]` | Doar pentru fișiere **noi** cu aspect (rolul lui `export.js`). | Nu citește `.xls` `[N]`. Citit-apoi-scris rescrie tot fișierul → nu garantează 1:1. Practic nemaiîntreținut. |
| xlsx-populate | [README](https://app.unpkg.com/xlsx-populate@1.21.0/files/README.md) · MIT · 1.21.0 (**martie 2020**) `[V]` | Aceeași idee ca `wb.js` (umblă direct în XML, păstrează stilurile), merge în browser. | Nu recalculează formule și nu scrie valorile lor; doar `.xlsx`; neîntreținut de aproape 7 ani `[V]`. `wb.js` face deja mai mult → **nu îl luăm**. |
| HyperFormula (calculator de formule) | [hyperformula](https://www.npmjs.com/package/hyperformula) 4.0.0 (dec. 2026); licență proprie (GPL-3 sau comercială `[N]`) | Ar înlocui micul calculator din `wb.js`. | Licență nepotrivită pentru un repo public + foarte mare. **Nu.** |
| Modificarea `.xls` pe loc | — | — | Nu am găsit nicio bibliotecă liberă, verificată, care schimbă doar câteva căsuțe într-un `.xls` în browser `[N]`. Nu ne bazăm pe asta. |

### 1.4 Rețeta pentru „1:1 garantat”

1. **Un singur drum de scriere:** `.xlsx/.xlsm` → peticire pe loc; `.xls/.xlsb/.ods` → conversie completă (toate foile, toate căsuțele) → aceeași peticire.
   La formatele vechi, notă cinstită: „fișierul era în format vechi; rândurile și textele sunt identice, aspectul (culori, chenare) e simplificat”.
2. **Verificare automată înainte de descărcare** (în aplicație, nu doar în teste): recitesc originalul și rezultatul și compar toate căsuțele din afara coloanelor de preț/valoare.
   Pe ecran: „Verificat: 914 căsuțe identice · 259 prețuri scrise”. Dacă apare o diferență, descărcarea se oprește și se arată unde.
3. **„Unde scriu prețul”** se arată înainte de descărcare („coloana E — Preț unitar manoperă”), cu schimbare la o atingere; alegerea se ține minte pentru liste cu același cap de tabel.
4. **Formule în căsuța de preț:** se numără și se întreabă o singură dată („520 de căsuțe au formule: le înlocuiesc cu prețurile tale?”). Niciodată sărite pe tăcute.
5. **Totaluri:** rămâne „recalculează la deschidere” + valorile socotite de calculatorul propriu; la teste, recalculare independentă cu LibreOffice și comparare cu suma din aplicație (cum face deja `plans/qa/ui_xl.py`).
6. Fișierul primit se păstrează neschimbat în cont (octeți), ca exportul să se poată reface oricând.

---

## 2. Merge fără internet, cu date private mari (Supabase gratuit + GitHub Pages)

### 2.1 Limite verificate

| Ce | Valoare | Sursă |
|---|---|---|
| Supabase gratuit | bază 500 MB · fișiere 1 GB · cel mult 50 MB pe fișier · trafic 5 GB (+5 GB din cache) · 2 proiecte · **proiectul se oprește după o săptămână fără activitate** · fără copii automate | [prețuri](https://supabase.com/pricing.md) `[V]` |
| GitHub Pages | site ≤ 1 GB · 100 GB/lună (limită moale) · nu e gândit pentru „tranzacții sensibile” (parole) | [limite](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) `[V]` |
| Loc pe aparat (IndexedDB) | Chrome și Safari: până la ~60% din disc pe site; Firefox: 10% sau 10 GiB. Implicit datele pot fi șterse la lipsă de spațiu; `navigator.storage.persist()` cere păstrare. | [MDN](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) `[V]` |
| Safari | Șterge datele unui site nefolosit 7 zile (în browser). Aplicația pusă pe ecranul principal are numărătoarea ei și nu e de așteptat să fie ștearsă. | [MDN](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), [WebKit](https://webkit.org/?p=14403), [clarificarea din 2020](https://www.osnews.com/story/131566/apple-just-killed-offline-web-apps-while-purporting-to-protect-your-privacy/) `[V]` |
| Dezarhivare în browser | `DecompressionStream("gzip")` există în toate browserele din mai 2023 → fără bibliotecă. | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream) `[V]` |

Observație: pe Pages stau doar fișierele aplicației; parola merge direct la Supabase prin HTTPS, nu la Pages. Fraza GitHub despre „tranzacții sensibile” trebuie totuși cunoscută de șeful de echipă.

### 2.2 Cum ținem catalogul (10–25 MB) — propunere

- **Unde:** găleată **privată** în Supabase Storage, cu regulă de acces doar pentru contul lui. Fișierele private se iau cu cererea autentificată sau cu adresă semnată cu termen ([doc](https://supabase.com/docs/guides/storage/serving/downloads.md)) `[V]`. Regula exactă pe `storage.objects`: `[N]`, de scris și de testat fără parolă (C8).
- **Formă:** `norme/v12/manifest.json` (versiune, lista bucăților, mărimi, amprentă SHA-256) + 2–4 bucăți `.json.gz` de ~1 MB. Bucăți mici = pe semnal slab se reia doar bucata căzută.
- **Pe aparat:** IndexedDB (nu `localStorage`, care e mic `[N]`). Se scrie versiunea nouă alături, se verifică amprenta, apoi se mută „arătătorul” pe ea și se șterge cea veche. La ieșirea din cont se șterge tot.
- **Versiuni:** la pornire se compară numai `manifest.json` (câțiva KB). Traficul e neglijabil față de 5 GB/lună.
- **Niciodată** în lista de fișiere păstrate de `sw.js` și niciodată în repo (C8).
- Indexul de căutare se construiește într-un fir separat (Web Worker) și se păstrează și el în IndexedDB (detalii: celălalt cercetător).

| Bibliotecă | Link · licență · stare | Folosire | Riscuri |
|---|---|---|---|
| **idb** | [idb](https://www.npmjs.com/package/idb) 8.0.4 (oct. 2026), ISC `[V]` | Recomandată: strat subțire peste IndexedDB. | Scriem noi sincronizarea (e puțin). |
| Dexie | [dexie](https://www.npmjs.com/package/dexie) 4.4.7, Apache-2.0 `[V]` | Dacă vrem interogări și scrieri în grup. | Mai mare; nu e nevoie pentru un singur om. |
| localForage | 1.10.0, Apache-2.0, **ultima versiune 2021** `[V]` | — | Învechită. Nu. |
| RxDB + Supabase | [doc](https://rxdb.info/replication-supabase.md), Apache-2.0, 17.8.0 `[V]` | **Model de urmat**, nu de instalat: coloane `_modified` și `_deleted`, ștergere „moale”, tragere pe bucăți după (dată, id), scriere cu verificarea versiunii. | Greu pentru nevoia noastră. |
| PowerSync | [@powersync/web](https://www.npmjs.com/package/@powersync/web) 2.7.2, Apache-2.0 `[V]` | Alternativă „la cheie”. | Serviciu în plus; contrazice „gratuit și simplu”. |
| Workbox | [workbox-window](https://www.npmjs.com/package/workbox-window) 7.4.1, MIT `[V]` | Nu e nevoie: `sw.js` de acum e scurt și bun (rețea întâi, apoi păstrat). | — |

### 2.3 Telefon ↔ laptop și conflicte

- Fiecare ofertă = un rând cu `rev` (număr care crește), `updated_at`, `deleted` (ștergere moale, ca să afle și celălalt aparat).
- Scrierea: „schimbă doar dacă `rev` e cel pe care îl știu”. Dacă nu se potrivește → conflict.
- Conflict (rar: același om, două aparate): câștigă ultima salvare, iar versiunea pierdută intră în istoric (`bak.docs_copii`) cu mesaj „pe laptop era o versiune mai nouă; pe cea de aici am păstrat-o în istoric”. Nimic nu se pierde pe tăcute.
- Fără semnal: schimbările stau într-o coadă în IndexedDB și pleacă la revenirea semnalului sau la redeschidere. Nu ne bazăm pe „Background Sync” (lipsește în Safari `[N]`).
- **Risc:** oprirea proiectului gratuit după 7 zile. Aplicația trebuie să pornească din datele de pe aparat și să spună clar „nu pot ajunge la cont acum”. Dacă Ofertarea stă în același proiect cu Prezența (folosită zilnic), riscul e mic — de confirmat.

### 2.4 Exemple bune de urmat

- [Actual Budget](https://actualbudget.org/docs/budgeting/rules/) — aplicație „întâi pe aparat”, cu sincronizare; licență MIT `[N]`.
- [Exemplul RxDB + Supabase](https://www.github.com/pubkey/rxdb/blob/master/examples/supabase) — cod mic, complet `[N – neparcurs rând cu rând]`.
- `scv/lib/scv.js` de acum are deja „pornește din ce e păstrat, apoi împrospătează” — se păstrează ideea.

---

## 3. Modele de interfață și proiecte din care merită luate idei

| Proiect | Link · licență | Ce anume luăm | Atenție |
|---|---|---|---|
| **OpenRefine** — „reconciliere” | [manual](https://openrefine.org/docs/manual/reconciling) (doc CC BY 4.0 `[V]`; programul BSD-3 `[N]`) | Cel mai apropiat model de **„alege norma”**: potrivire sigură = un singur rând; nesigură = câteva variante cu scor sub rând; **o bifă = doar rândul acesta, două bife = toate rândurile cu același text**; filtru „nejudecate” din care rândul pleacă imediat ce l-ai judecat. | Doar ideea; e aplicație de birou. |
| **Actual Budget** — reguli învățate | [reguli](https://actualbudget.org/docs/budgeting/rules/) `[V]` | Modelul pentru **„învață de la el”** (C7): ce alegi devine regulă, se aplică singură data viitoare, există un ecran unde vezi, schimbi sau oprești regulile. | Ecranul „Regulile mele” trebuie să existe, altfel nu poate avea încredere. |
| **Invoice Ninja** | [ghid oferte](https://invoiceninja.github.io/docs/user-guide/quotes) `[V]`; licență Elastic 2.0 (nu e liberă; doar idei) [sursă](https://www.ssdnodes.com/learn/self-hosted-invoicing-software) `[V]` | Stări puține (ciornă / trimisă / acceptată); „copiază în ofertă nouă”; pe ecran lat, apăsarea pe rând deschide un panou lateral, nu altă pagină. | Nu copiem cod. Prima lor pagină e un tablou de bord — noi nu. |
| InvoiceShelf (urmașul Crater) | AGPL-3.0, activ; Crater e părăsit din feb. 2023 [sursă](https://www.ssdnodes.com/learn/self-hosted-invoicing-software) `[V]` | De privit lista de devize `[N – neparcursă de mine]`. | AGPL: doar idei. |
| InvoicePlane | MIT, activ (1.7.2, aug. 2026) [aceeași sursă](https://www.ssdnodes.com/learn/self-hosted-invoicing-software) `[V]` | De privit formularul de ofertă `[N – neparcurs de mine]`. | — |
| **OpenConstructionERP** | [PyPI](https://pypi.org/project/openconstructionerp/2.9.28/) · AGPL-3.0 `[V]` | Singurul proiect liber găsit cu listă de cantități + reguli de verificare automată + export Excel: ideea de **listă de reguli numite** care produc „ce cere atenție”. | Mare, cu AI și prețuri de piață — opusul cerinței lui. Doar ideea. |
| ERPNext, Akaunting | GPL-3 / licență de verificat `[N]` | Nimic anume: formulare grele, nu pentru telefon. | — |
| Tabele pe telefon (NN/g) | [articol](https://www.nngroup.com/articles/mobile-tables/) `[V]` | Cap de tabel lipit sus; prima coloană fixă; grupare pe capitole care se strâng; omul alege ce coloane vede; derularea pe lat e ultima soluție. | — |

Cum se traduc în ecranele noastre:

- **Prima pagină:** lista ofertelor (client, lucrare, sumă, dată), căutare sus, un singur buton mare „Ofertă nouă”. Fără tablou de bord.
- **Coada „Ce cere atenție”:** un singur rând pe ecran o dată, în ordinea banilor; jos, bară fixă „Ai verificat 62% din bani”. Trei butoane mari: „E bine” · „Altă normă” · „Nu ofertez”.
- **Dezvăluire treptată:** rândul arată doar denumire, cantitate, preț, un semn de siguranță. O atingere deschide de jos **„De ce acest preț”**: textul lui lângă textul normei, cod, ore × tarif = lei, banda surorilor, variantele. Nimic din acestea în listă.
- **Editare cu degetul:** pe telefon, rânduri-card și o foaie de editare cu câmpuri mari (`inputmode="decimal"`), nu tabel cu căsuțe; pe laptop, tabel cu cap lipit. Nicio bibliotecă de tabel (AG Grid, Tabulator au megabytes).
- **Ștergere:** din greșeală → „Anulează” 6–8 secunde pentru un rând; pentru o ofertă întreagă → confirmare cu numele clientului. Nu acțiuni ascunse doar în glisare.

---

## 4. Reguli pentru telefon, viteză și „să nu arate făcut de AI”

**Ușurință (se măsoară automat, vezi 5):**

- Ținte de atingere **≥ 44×44 px**. Standardul WCAG 2.2 cere minimum 24 px (nivel AA) și recomandă 44 px pentru comenzile importante ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)) `[V]`; Apple 44 pt, Google 48 dp `[N]`.
- Text **≥ 16 px în orice câmp**: sub 16 px, Safari pe iPhone mărește pagina la atingerea câmpului ([notă](https://www.stefanjudis.com/notes/mobile-safari-doesnt-zoom-into-form-inputs-with-minimum-16px)) `[V]`.
- Fără derulare pe orizontală la 390 px (verificat și la 360 și 320): `scrollWidth ≤ lățimea ecranului`.
- Cifre aliniate (`font-variant-numeric: tabular-nums`), sume la dreapta, „lei” o singură dată în capul coloanei.
- Tastatură de cifre la prețuri și cantități; virgula românească acceptată (`imp.js` o face deja).

**Viteză:**

- Praguri „bune” Google, la 75% dintre vizite: afișare ≤ 2,5 s, răspuns la atingere ≤ 200 ms, salturi de pagină ≤ 0,1 ([web.dev](https://web.dev/articles/defining-core-web-vitals-thresholds)) `[V]`.
- Regulamentul nostru: 1.000 de poziții ≤ 3 s pe laptop și ≤ 8 s cu procesorul încetinit de 4 ori.
- Propunere de buget (a mea, nu din sursă): primul ecran fără nicio bibliotecă mare; potrivirea normelor într-un Web Worker, pe grupe de 50–100 de rânduri, cu bară de progres; nimic care ține ecranul blocat peste 50 ms.
- Greutatea de acum `[T]`: `xlsx.full.min.js` 952 KB · `exceljs.min.js` 948 KB · `pdf.worker` 1.134 KB · `pdf.min.js` 377 KB · `supabase.js` 220 KB · `app.js` 208 KB · `imp.js` 113 KB · `core.js` 101 KB · `jszip` 98 KB. Cele mari se încarcă deja doar la nevoie — se păstrează regula.

**Să nu arate „făcut de AI”** (semnele cele mai des numite, după [această listă](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design) `[V]`; lista însăși spune că ele nu sunt dovezi, ci obiceiuri repetate fără rost):

- De evitat: degradeuri mov/albastru, efecte de sticlă și strălucire, text gri deschis pe alb, totul băgat în „carduri” (și carduri în carduri), etichete-pastilă peste tot, steluțe și săgeți pe fiecare buton, animații fără rost, titluri centrate, texte de reclamă.
- De făcut: **o singură culoare de accent** pe fond neutru; semnalele (sigur / de verificat / fără preț) prin semn + cuvânt, nu doar culoare; linii subțiri în loc de umbre; 3 mărimi de text, 2 grosimi; spații din aceeași scară (4/8/16/24); aliniere la stânga; cuvinte de lucru („Descarcă Excel”, „Nu ofertez”).
- Font: aplicația de acum folosește Plus Jakarta Sans, găzduit local. Varianta cea mai sigură e fontul telefonului (`system-ui`): 0 KB și arată „de-al casei” pe orice aparat `[N – alegere de gust, de hotărât de arhitect]`.

---

## 5. Testare

| Ce | Link · licență | Cum îl folosim | Limite |
|---|---|---|---|
| **Playwright** | [@playwright/test](https://www.npmjs.com/package/@playwright/test) 1.66.1, Apache-2.0 `[V]` | 4 „proiecte”: Chromium și WebKit × telefon 390×844 (`isMobile`, `hasTouch`) și laptop 1280×800 ([emulare](https://playwright.dev/docs/emulation)) `[V]`. Cele 8 sarcini din C4 rulează pe toate 4. | WebKit din Playwright nu e chiar Safari de pe iPhone `[N]` → o trecere de mână pe telefonul real rămâne necesară. |
| „Merge fără internet” | [service workers](https://playwright.dev/docs/service-workers) `[V]` | Chromium: deschid o dată cu internet, aștept `serviceWorker.ready`, pun `offline: true`, reîncarc, fac sarcina 2 cap-coadă, revin online și verific că oferta a ajuns în cont. | **Playwright testează service worker doar în Chromium** `[V]` → pe WebKit nu se poate dovedi automat; se scrie la „ce nu s-a putut verifica”. Testele de acum pornesc cu `service_workers="block"`, deci offline-ul **nu e testat deloc** azi. |
| Comparare vizuală | [opțiuni](https://playwright.dev/docs/api/class-snapshotassertions) `[V]` | `toHaveScreenshot` cu `maxDiffPixelRatio` mic, fonturi locale, animații oprite, datele de pe ecran fixate. Imaginile de referință se fac în același container. | În Playwright pentru Python compararea vizuală lipsește `[N]` → fie rulăm testele în JS, fie comparăm cu [pixelmatch](https://www.npmjs.com/package/pixelmatch) (ISC `[V]`). |
| Procesor încetinit ×4 | comandă CDP `Emulation.setCPUThrottlingRate` `[N]` | Pentru pragul de 8 s din C6. | Doar Chromium. |
| Reguli de telefon | test propriu | Pentru fiecare ecran: toate elementele apăsabile ≥ 44×44; mărimea textului din câmpuri ≥ 16 px; fără derulare pe lat; **nicio eroare în consolă** (`console.error`, `pageerror` → test picat). | — |
| Excel descărcat | openpyxl + LibreOffice (sunt în container `[T]`) | Prind descărcarea, o deschid cu doi cititori independenți, recalculez, compar cu sumele din aplicație și cu originalul (C5), pe toate fișierele din banc. | Excel adevărat nu e în container → o deschidere de mână pe laptopul lui. |
| Accesibilitate | [@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright) 4.14.1, MPL-2.0 `[V]` | Contrast și etichete pe fiecare ecran. | Opțional. |

Testele de acum (`plans/qa/*.py`, Playwright pentru Python, cu un Supabase fals) sunt un început bun: se păstrează `mock-supabase.js` și ideea din `ui_xl.py`.

---

## 6. Recomandări pentru versiunea nouă

**Biblioteci (toate încărcate doar la nevoie, în afară de Supabase):**

1. **JSZip 3.10.2** + **`wb.js`** — scrierea în fișierul clientului. Se păstrează aproape întreg.
2. **SheetJS 0.20.3** — citire și conversia formatelor vechi. Cu curățarea din P3b.
3. **ExcelJS 4.4.0** — numai pentru ofertele scrise de mână / pe capitole (`export.js`). De urmărit: e nemaiîntreținut.
4. **idb 8** — păstrarea pe aparat. Fără RxDB, PowerSync, Dexie, Workbox, fără bibliotecă de tabel.
5. **pdf.js** — rămâne, doar la liste PDF.
6. **@playwright/test** + openpyxl + LibreOffice — testare.

**Păstrăm din codul de acum:**

- `wb.js`: `patchSheet`, `plan`, `fill`, calculatorul de formule, notele în română.
- `imp.js`: cititul numerelor și al unităților, foile/rândurile ascunse, „nu schimb fișierul citit”.
- `sw.js`: rețea întâi, apoi ce e păstrat; bibliotecile mari din păstrare.
- `scv.js`: pornirea din datele păstrate; `plans/qa`: Supabase-ul fals și verificarea Excelului cu LibreOffice.

**Schimbăm:**

1. `.xls/.xlsb/.ods`: în loc de „fișier nou din poziții” → **conversie completă + peticire** (P3). Aduce C5 de la picat la trecut pe cele 6 `.xls` din banc.
2. **Verificarea 1:1 intră în aplicație**, înainte de fiecare descărcare, cu rezultatul scris pe ecran (1.4, pct. 2).
3. Recunoașterea coloanei de preț a clientului (P4) + ecranul „unde scriu prețul”.
4. Regulă vizibilă pentru căsuțele de preț cu formule (P5).
5. Catalogul mare (10–25 MB): **găleată privată + bucăți comprimate + IndexedDB + versiuni** (2.2). Acum normele stau în cont, ca document (`[N]` — nu am citit tot codul de încărcare).
6. Ofertele: `rev` + ștergere moale + coadă de trimis + istoric la conflict (2.3).
7. Interfața: coadă „în ordinea banilor”, un rând o dată; „De ce acest preț” la o atingere; carduri pe telefon, tabel pe laptop (3).
8. Teste: matrice 2 browsere × 2 ecrane, test de offline în Chromium, reguli de 44 px / 16 px / fără derulare pe lat, zero erori în consolă (5).

**Ce rămâne neverificat și trebuie spus arbitrilor:**

- Cum deschide **Excel adevărat** fișierele convertite din `.xls` (am verificat doar cu openpyxl și LibreOffice).
- Service worker pe **Safari de iPhone** (nu se poate automatiza în Playwright).
- Regula de acces pe găleata privată (de scris și de testat fără parolă).
- Aspectul fișierelor `.xls` convertite: conținutul e identic, culorile și chenarele nu.
- Pe o pagină de documentație Supabase era un text adresat asistenților AI (cerea trimiterea unui raport către ei); nu l-am urmat.
