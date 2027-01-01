# Potrivirea unui rând din listă cu norma Deviz — cercetare (Cercetător 1)

Data: 1 ian. 2027. Surse: pagini publice (GitHub, documentații, articole, site-urile programelor românești).
Semne: **[V]** = citit de mine în sursă · **[N]** = neverificat (nu am putut deschide pagina sau sursa nu spune) ·
**[M]** = măsurat de mine pe bancul de probă (doar cifre; niciun text de normă nu apare aici).
Cerința: totul în browser, pe telefon, fără server, fără model AI la rulare, gratuit.

## 0. Pe scurt

1. Nicio bibliotecă de căutare nu rezolvă problema grea. Toate găsesc ușor „norme care seamănă”; greul e să alegi
   norma corectă dintre „surori” care diferă doar prin mărime, material sau unitate. Asta se face cu reguli pe câmpuri.
2. Un index scris de mână e suficient și mic: ~75.000 de norme → ~5,6 MB, construit în ~1 s, căutare ~15 ms/rând [M].
3. Siguranța vine din abținere: „sigur” se dă numai când câmpurile tari se potrivesc și locul 2 nu poate schimba prețul.
4. Pragurile nu se pot alege fără un set de rânduri cu răspunsul corect știut. Acum nu există un asemenea set [M].
5. Programele românești fac la fel în mare: întâi cod + denumire, apoi propunere automată cu scor, apoi omul confirmă.

## 1. Biblioteci de căutare în browser

| Bibliotecă | Ce e | Licență | Bun pentru noi | Riscuri |
|---|---|---|---|---|
| [MiniSearch](https://github.com/lucaong/minisearch) | index inversat, ordonare BM25+, prefix, greșeli de scriere, ponderi pe câmpuri, ȘI/SAU, salvare în JSON și încărcare pe bucăți [V] ([opțiuni](https://lucaong.github.io/minisearch/types/MiniSearch.SearchOptions.html)) | MIT [V] | cel mai potrivit generator de candidați; `processTerm` poate întoarce mai multe cuvinte (sinonime) [V] | implicit doar litere mici: fără diacritice, fără stemmer, fără cuvinte de umplutură — le scriem noi [V]; mărimea pachetului [N] |
| [FlexSearch](https://github.com/nextapps-de/flexsearch) | foarte rapid la căutare; index persistent în IndexedDB; pachete de 4,5–16,3 kB gzip [V] | Apache-2.0 [V] | viteză | scorul nu e BM25 (ține de poziția cuvintelor) [V] → greu de explicat în „Dovada prețului”; memorie mare la indexare (vezi tabelul de jos) |
| [Orama](https://github.com/oramasearch/orama) | BM25, ponderi pe câmpuri, filtre, toleranță la greșeli, stemmer pentru 30 de limbi, inclusiv română ([listă](https://www.mintlify.com/oramasearch/orama/text-analysis/stemming)) [V] | Apache-2.0 [V] | singura cu stemmer românesc gata făcut | mai grea la pornire și în memorie; pluginurile QPS / PT15 [N] |
| [Lunr](https://github.com/olivernn/lunr.js) + [lunr-languages](https://github.com/MihaiValentin/lunr-languages) | index fix, căutare cu wildcard și distanță de editare; română prin lunr-languages [V] | [N] | — | ultimele modificări vizibile sunt din 2020 [V]; indexul nu se poate completa după construire [N] |
| [Fuse.js](https://github.com/krisk/Fuse) | potrivire aproximativă, fără index inversat: parcurge toată lista la fiecare căutare [V] | Apache-2.0 [V] | liste mici | autorii o recomandă pentru seturi mici–medii; la 100.000 de rânduri ~74 ms (simplu) și ~193 ms (pe cuvinte) pe căutare, pe un calculator de vârf ([sursa](https://www.fusejs.io/performance.html)) [V] → prea lent pentru o listă de 1.000 de rânduri pe telefon |
| [uFuzzy](https://github.com/leeoniya/uFuzzy) | filtru pentru liste de fraze scurte, ~7,5 kB, fără index, pornește sub 1 ms, cuvinte în orice ordine, o greșeală per cuvânt, funcție de scos accentele [V] | MIT [V] | căsuța „caută altă normă” (omul tastează) | nu ordonează după importanța cuvintelor (nu e BM25) → nu e bun ca motor automat |
| [fuzzysort](https://github.com/farzher/fuzzysort) | potrivire de tip „litere în ordine”, ca în editoarele de cod [V] | [N] | — | gândit pentru nume de fișiere, nu pentru denumiri tehnice lungi |
| [SQLite FTS5](https://sqlite.org/fts5.html) în browser ([sqlite-wasm](https://github.com/sqlite/sqlite-wasm/)) | BM25 cu pondere pe coloană, scoatere de diacritice, prefix, index pe trigrame [V] | [N] | căutare + filtre într-un singur loc | fișier mare de încărcat și stocare specială în browser [N]; prea mult pentru nevoia noastră |

**Comparație publică** (tabelul autorului uFuzzy, oct. 2023, 162.000 de fraze scurte, Chrome 117, laptop) [V] —
versiuni vechi, dar ordinea de mărime e utilă:

| Bibliotecă | Pornire (ms) | 86 de căutări (ms) | Memorie rămasă |
|---|---|---|---|
| uFuzzy | 0,5 | 434 | 7,4 MB |
| MiniSearch | 504 | 1.453 | 67 MB |
| Lunr | 1.704 | 996 | 123 MB |
| Orama | 2.650 | 225 | 192 MB |
| FlexSearch (Light) | 3.210 | 83 | 316 MB |
| Fuse.js | 31 | 33.875 | 13,9 MB |
| fuzzysort | 50 | 1.321 | 84 MB |

Diacritice: nicio bibliotecă nu tratează singură perechea ş/ș, ţ/ț (sedilă vs virgulă) — se rezolvă în două rânduri de cod
înainte de indexare. Salvarea indexului: la noi reconstruirea durează ~1 s [M], deci salvarea e doar un confort.

## 2. Metode de potrivire a înregistrărilor („record linkage”)

| Metodă | Ce e | Sursă | Cum am folosi-o | Riscuri |
|---|---|---|---|---|
| Comparare pe câmpuri | nu compari tot textul, ci fiecare câmp separat, apoi aduni | [dedupe](https://docs.dedupe.io/en/latest/how-it-works/Matching-records.html) [V], licență [N] | câmpuri: operație, obiect, material, mărime, unitate | câmpurile trebuie scoase corect din text; o scoatere greșită strică tot |
| Ponderi Fellegi–Sunter | fiecare câmp dă puncte = log2(m/u): m = cât de des se potrivește la perechi corecte, u = la perechi greșite; punctele se adună și se transformă în probabilitate | [Splink, teorie](https://moj-analytical-services.github.io/splink/topic_guides/theory/fellegi_sunter.html) [V], licență [N] | scor explicabil: „+6 mărimea, +4 materialul, −2 unitatea”; exact ce cere „Dovada prețului” | presupune câmpuri independente; la noi obiectul și unitatea sunt legate → ponderile se verifică pe date |
| Valori rare cântăresc mai mult | o potrivire pe o valoare rară e dovadă mai tare decât pe una comună | [Splink, frecvențe](https://moj-analytical-services.github.io/splink/topic_guides/comparisons/term-frequency.html) [V] | „robinet” spune puțin, „hidrofor” spune mult (același rol ca IDF din BM25) | valorile foarte rare pot umfla scorul; se pune un plafon |
| BM25F | BM25 pe mai multe câmpuri: aparițiile se adună cu pondere pe câmp **înainte** de plafonare, nu se adună scoruri separate | [Robertson & Zaragoza 2009](https://staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf) [V] | obiectul și materialul cântăresc mai mult decât restul denumirii | puțin câștig dacă norma are un singur câmp de text; util după ce scoatem câmpurile |
| TF-IDF pe grupuri de 3 litere | textele devin mulțimi de bucăți de 3 litere; prinde greșeli de scriere și forme diferite ale cuvântului | [articol](https://bergvca.github.io/2017/10/14/super-fast-string-matching.html) [V] | doar ca rezervă pentru cuvinte scrise greșit | autorul arată că nume care diferă printr-un singur caracter ies peste 0,99 [V] — la noi acel caracter e mărimea. **Nu** ca scor final |
| Regresie logistică învățată din etichete | ponderile câmpurilor se învață din perechi marcate corect/greșit; întrebările se aleg din perechile unde regulile se contrazic | dedupe [V] | ponderile pornesc puse de mână și se reglează din confirmările lui | puține exemple la început → pas mic, limite pe ponderi, vetourile nu se învață |
| Ordonare după „bani în joc” | omul verifică întâi unde greșeala ar costa cel mai mult | ideea echipei + „active learning” | ordine = valoarea poziției × (1 − încrederea) | dacă încrederea e prost calibrată, ordinea e proastă → de aceea calibrarea (cap. 5) |

## 3. Proiecte open-source de estimare / potrivire de liste de cantități

| Proiect / lucrare | Ce e | Licență | Lecția pentru noi |
|---|---|---|---|
| [OpenConstructionERP](https://github.com/datadrivenconstruction/OpenConstructionERP) | ERP de construcții găzduit local; potrivirea cu baza de costuri folosește vectori + cuvinte + reguli, în 7 etape; arată scor de încredere și avertizează că un specialist trebuie să verifice [V] | AGPL-3.0 [V] | și ei combină trei feluri de potrivire, niciuna singură nu ajunge. Codul nu se poate copia (AGPL) și cere server + model AI |
| [DDC CWICR](https://github.com/datadrivenconstruction/OpenConstructionEstimate-DDC-CWICR) | bază deschisă: ~55.700 de articole de lucrări și ~27.700 de resurse, 11 limbi, fără română; căutare cu vectori OpenAI + Qdrant + un model mare care reordonează [V] | date CC BY-NC 4.0, cod Apache-2.0 [V] | nefolosibil la noi: date necomerciale, altă țară, cere server și chei plătite. Ideea bună: fiecare articol are ore pe meserii, ca rețeta Deviz |
| [Clasificarea codurilor de lucrări în liste de drumuri (Coreea), 2023](https://ascelibrary.com/doi/10.1061/JCEMD4.COENG-12730) | ~65.500 de rânduri față de ~12.750 de articole standard; scor simplu pe cuvinte comune; 91,12% declarat [V] | articol | (1) distanța pe litere (Jaro–Winkler) a fost încercată și aruncată [V]; (2) textul scurt se completează cu numele capitolului de deasupra [V]; (3) unele rânduri nu au cod potrivit deloc (sume globale, materiale date de beneficiar) [V]; (4) pragul ales fără răspunsuri știute face cifra nesigură — chiar autorii o spun [V] |
| [Clasificare ICMS (Deza ș.a.)](https://arxiv.org/pdf/2211.07705) | ~52.000 de descrieri în 32 de clase; cel mai bun: model simplu pe cuvinte (0,932), la egalitate cu rețele adânci [V] | articol | la texte scurte și tehnice cuvintele-cheie duc greul; modelele grele nu aduc nimic în plus |
| [Listă de prețuri Lombardia (Polimi, 2023)](https://re.public.polimi.it/bitstream/11311/1257244/1/AN%20AUTOMATED%20FRAMEWORK%20FOR%20ENSURING%20INFORMATION%20CONSISTENCY%20IN%20PRICE%20LIST%20TENDERING%20DOCUMENT.pdf) | TF-IDF + cosinus, primele 5 arătate omului; ~75% corecte în total, între ~42% și ~97% pe domenii [V] | articol | singular/plural a mutat răspunsul corect de pe locul 3 pe locul 1 [V] → trebuie stemmer; multe „greșeli” erau de fapt articole care lipseau din listă [V] → „nu există normă” trebuie spus, nu forțat |
| [Potrivire linii de factură cu catalogul (2026)](https://www.preprints.org/manuscript/202605.0214) | căutare hibridă + model mare; ținta declarată e „corectul în primele 3”, nu locul 1 [V] | articol | produsele care diferă doar printr-un atribut care lipsește din rând (culoare, capacitate) plafonează orice metodă [V] — la noi: mărimea lipsă → nu ghicim, întrebăm |

Nu am găsit un proiect deschis care să potrivească liste românești cu norme de deviz în browser.

## 4. Dimensiuni, unități, text românesc

| Subiect | Ce am găsit | Cum am folosi |
|---|---|---|
| Scos mărimi din text | [quantulum3](https://pypi.org/project/quantulum3/0.7.2): Python, MIT, gândit pentru engleză [V] → nu merge în browser. Nu am găsit o bibliotecă JS pentru DN / Ø / PN / secțiuni [N] | scriem de mână ~15 expresii regulate: `DN 25`, `Ø25`, `D=25`, `1/2"`, `1 1/4 țoli`, `PN20`, `350x250`, `3x2,5 mmp`, intervale `80-125 mm` |
| Țoli ↔ DN | tabel standard: 1/2"=15, 3/4"=20, 1"=25, 1 1/4"=32, 1 1/2"=40, 2"=50, 2 1/2"=65, 3"=80, 4"=100; DN e o etichetă, nu un diametru exact ([Wikipedia](https://en.wikipedia.org/wiki/Nominal_Pipe_Size)) [V] | tabel fix în cod. Atenție: Ø25 la PPR e diametru exterior, nu DN25 → echivalența depinde de material; se aplică doar unde norma vorbește în DN/țoli |
| Diacritice | ş/ţ cu sedilă și ș/ț cu virgulă sunt caractere diferite; stemmerul Snowball le unifică el însuși înainte de lucru ([sursa](https://snowballstem.org/algorithms/romanian/stemmer.html)) [V] | litere mici → ş,ș→s; ţ,ț→t → scoatere semne (NFD) — aceeași funcție pentru liste și pentru norme |
| Stemmer românesc | algoritmul oficial Snowball (5 pași) [V]; în JS: [snowball-stemmers](https://npmjs.com/package/snowball-stemmers) (ISC, include româna) [V], lunr-languages, Orama. Licența Snowball [N] | de comparat pe banc cu o tăiere ușoară de terminații scrisă de mână; la testul nostru mecanic diferențele au fost mici [M] |
| Sinonime (brățară = bridă) | nu am găsit o listă publică pentru instalații în română [N] | tabel al nostru, mic, crescut din schimbările lui; se aplică la indexare și la căutare ca „același cuvânt”. Vocabularul normelor are doar ~12.000 de cuvinte diferite [M], deci tabelul se poate întreține de mână |
| Unități | în catalog aceeași unitate apare scrisă în mai multe feluri (buc/bucata, m/ml/metru, mp/metru patrat) [M] | tabel de unități canonice + grupe compatibile; buc ↔ m = nepotrivire tare |

## 5. Când să se abțină

| Idee | Sursă | Cum am folosi |
|---|---|---|
| Clasificare selectivă: modelul are voie să nu răspundă; alegi pragul ca greșeala pe ce răspunde să fie sub o țintă; plătești cu acoperire | [Geifman & El-Yaniv 2017](https://arxiv.org/abs/1705.08500) [V] | ținta se fixează întâi (de ex. cel mult 1 greșeală la 100 de „sigur”), apoi pragul se citește de pe setul cu răspunsuri știute |
| Calibrare: dintre cele cu „80%”, cam 80% trebuie să fie corecte; metoda sigmoid la date puține, izotonică abia peste ~1.000 de exemple | [scikit-learn](https://scikit-learn.org/stable/modules/calibration) [V] | sigmoid cu 2 numere, recalculat în browser din confirmările lui; izotonică nu, avem prea puține exemple |
| Diferența față de locul 2 | practică obișnuită; folosită ca scor de încredere și în lucrarea de mai sus | diferența se măsoară față de primul candidat din **altă familie** sau cu **alte ore**; doi candidați cu aceleași ore dau același preț, deci nu contează care e ales |
| Vetouri | lecțiile din cap. 3 | operație opusă (montare/demontare), obiect diferit, material diferit, unitate incompatibilă, mărime diferită → niciodată „sigur”, oricât de mare e scorul |

## 6. Ce spun public programele românești de devize

| Program | Ce spune public | De reținut |
|---|---|---|
| eDevize ([site](https://www.edevize.ro/), [pagina AI](https://edevize.ro/resurse/solutii-dedicate/evision-ai/), [SEAP Expert](https://edevize.ro/seap-expert/)) | listele care au doar descriere, unitate și cantitate pot fi încadrate în norme cu AI; pentru fiecare poziție se propune norma și rețeta, cu un scor de potrivire pe care omul îl verifică; la preluarea din SEAP semnalează unități diferite, descrieri schimbate de proiectant, norme asimilate [V] | expresia „asociere inteligentă” nu apare pe paginile citite (apar „asociere automată” și „asociere AI”) [V]; nu spun cum se calculează scorul și nici vreo rată de reușită [V]; manualul [N] |
| Deviz 360 / WinDoc Deviz ([site](https://deviz.ro/), [ghid](https://deviz.ro/ghid-devize-360.php)) | funcția se numește acum „Import AI”: tabele Excel sau PDF, inclusiv scanate; întâi caută articolele în baza proprie după simbol și denumire; cele negăsite sunt marcate cu galben și omul cere o potrivire cu AI, pe care o acceptă toată sau rând cu rând; ce rămâne negăsit intră fără rețetă [V] | ordinea lor: exact → propunere → confirmare. Nu descriu criteriile potrivirii [V] |
| [Devizeroo](https://devizeroo.ro/) | descrii lucrarea în cuvinte și primești o listă de materiale și costuri pe care o corectezi; număr limitat de devize cu AI pe plan [V] | nimic public despre import de liste sau despre asocierea cu norme [V] |

Toate trei folosesc un model AI pe serverul lor pentru pasul greu. Noi nu avem voie → rețeta de mai jos îl înlocuiește cu
câmpuri + reguli + învățare din confirmări. Niciunul nu promite public o rată de potrivire automată.

## 7. Ce am măsurat pe bancul de probă [M]

Script: `/home/claude/banc/cercetare/bench-potrivire.js` (în afara repo-ului). Calculator de lucru cu 2 nuclee, Node 22.
Pe telefon timpii vor fi de câteva ori mai mari — nemăsurat.

- ~75.000 de norme; ~84% au cel puțin un număr în text; ~79% din rândurile unei liste reale de ~1.000 de poziții au număr.
- Dacă maschezi numerele rămân ~38.500 de „familii”; ~61% din norme stau în familii cu cel puțin 2 surori (cea mai mare: peste 200).
- Index inversat BM25 scris de mână (~100 de rânduri de cod): construit în 0,7–1,5 s; ~5,6 MB în tablouri de numere;
  10.000–14.000 de termeni; ~1,1 milioane de apariții.
- Căutare, neoptimizată: în medie ~15 ms pe rând, 95% sub ~40 ms, maxim ~130–210 ms → listă de 1.000 de rânduri ≈ 15 s
  aici; trebuie mutată pe un fir separat, cu bară de progres, și optimizată.
- Test mecanic (2.000 de norme „stricate”: fără diacritice, 30% din cuvinte scoase, ordine amestecată): norma corectă e în
  primele 5 la 99,3%, dar pe locul 1 doar la ~85–87%. Regula „toate numerele trebuie să se potrivească” a urcat locul 1
  numai de la 85,2% la 85,9%, fiindcă aici încurcătura vine din cuvintele scoase, nu din numere.
- Cele trei feluri de tratare a terminațiilor (deloc / primele 6 litere / tăiere ușoară) au dat rezultate aproape egale.
- **Limită:** testul arată doar că lista de candidați e bună. Nu spune nimic despre precizia pe liste reale: pe banc nu există
  rânduri cu norma corectă știută (codurile din liste sunt ale proiectantului, nu simboluri de normă).
- Nu am instalat și nu am rulat bibliotecile din cap. 1 pe datele noastre; cifrele lor sunt cele publicate de alții.

## 8. Rețeta recomandată

**Biblioteci: niciuna pentru motor.** De ce: (a) indexul e mic și rapid scris de mână [M]; (b) partea grea — câmpuri,
mărimi, vetouri — nu există în nicio bibliotecă; (c) „Dovada prețului” cere un scor pe care îl putem desface pe bucăți;
(d) fără dependențe nu avem griji de licență sau de proiecte părăsite. Dacă arhitectul vrea totuși o bibliotecă pentru
candidați: MiniSearch (MIT). Pentru căsuța de căutare manuală: uFuzzy (MIT).

**A. O singură dată, la încărcarea normelor (pe fir separat)**
1. Curăță textul: litere mici; ş,ș→s; ţ,ț→t; scoate semnele; `Ø`, `⌀`, „fi” → marcaj de diametru; virgula zecimală → punct;
   `×`, `*`, `X` între numere → `x`.
2. Scoate câmpurile fiecărei norme: **operație** (montare, demontare, probă, izolare, vopsire…), **obiect** (țeavă, robinet,
   cot, tubulatură…), **material** (PPR, cupru, oțel, PVC, PEHD, fontă…), **mărimi** (DN, Ø, țoli→DN, PN, secțiune AxB, mmp,
   intervale), **unitate canonică**. Ce nu se poate scoate rămâne gol, nu ghicit.
3. Familia = text cu numerele mascate + unitate. Fiecare familie își ține surorile ordonate după mărime, cu orele lor.
4. Index inversat BM25 pe cuvinte (după sinonime și tăierea terminațiilor) + index de grupuri de 3 litere **doar peste
   vocabular** (~12.000 de cuvinte), pentru cuvintele scrise greșit.
5. Opțional: tablourile se păstrează în IndexedDB cu număr de versiune; dacă lipsesc, se refac în ~1–3 s.

**B. Pentru fiecare rând din listă**
1. **Regula lui întâi.** Text curățat + unitate, găsit identic printre confirmările lui → norma aceea, „verificat de tine”.
   Apoi: aceeași familie confirmată, altă mărime → sora potrivită, marcată „după regula ta”, de confirmat o dată.
2. **Rânduri care nu sunt lucrări** (titlu, sumă globală, doar material): motiv cinstit, fără căutare.
3. **Context.** La rândurile scurte se adaugă, cu pondere mică, numele capitolului de deasupra.
4. **Candidați.** Căutare BM25 cu „SAU”, primele ~200. Cuvânt necunoscut de 5+ litere → cel mai apropiat cuvânt din
   vocabular, cel mult o literă diferență; altfel se ignoră și se notează la „ce n-am înțeles”.
5. **Comparare pe câmpuri**, pentru fiecare candidat: operație (egală / nespusă / opusă), obiect (egal / sinonim / diferit),
   material (egal / lipsă într-o parte / diferit), mărime (egală / în interval / vecină / diferită / lipsă), unitate
   (egală / compatibilă / incompatibilă), acoperire (cât din cuvintele importante ale rândului se regăsesc în normă, și invers).
6. **Scor** = suma punctelor pe câmpuri (log m/u pe fiecare nivel) + BM25 adus la aceeași scară. Punctele pornesc puse de
   mână. Vetourile din cap. 5 nu intră în sumă: taie candidatul din „sigur”.
7. **Alegerea surorii.** În familia câștigătoare se ia norma cu mărimea din rând sau cu intervalul care o conține.
   Rând fără mărime + surori cu ore diferite → nu se alege singur: se arată surorile și banda de ore.
8. **Hotărârea.** „Sigur” numai dacă toate sunt adevărate: niciun veto; mărime egală sau în interval (sau familia are o
   singură normă); unitate egală ori compatibilă; acoperire peste prag; diferență peste prag față de primul candidat din
   altă familie — sau locul 2 are exact aceleași ore. Altfel „de verificat”, cu primele 3–5 la o atingere. Dacă nici
   acoperirea minimă nu e atinsă: „nu există normă potrivită”, cu motivul.
9. **Încrederea** = scor trecut printr-o curbă sigmoid cu 2 numere. Pragurile se aleg pe setul cu răspunsuri știute, astfel
   încât greșelile la „sigur” să stea sub țintă; până există setul, pragurile rămân strânse, cu mai puține „sigur”.

**C. După ce el confirmă sau schimbă**
1. Se salvează regula (text + unitate → normă) și regula de familie. Acestea bat orice scor la listele următoare.
2. Norma aleasă = exemplu bun, cele respinse din primele 5 = exemple rele → un pas mic de regresie logistică pe punctele
   câmpurilor (cu frână și cu limite; vetourile nu se ating). Ponderile se țin în contul lui, cu copie a celor vechi.
3. Dacă a ales o normă care avea alt cuvânt pentru același obiect, aplicația propune perechea ca sinonim și îl întreabă.
   Nu se adaugă singură.
4. Ordinea de verificare: valoarea poziției × (1 − încrederea), descrescător; pozițiile din aceeași familie se strâng
   laolaltă, ca o singură confirmare să le rezolve pe toate.

## 9. Riscuri și ce rămâne de făcut

- **Lipsește setul cu răspunsuri știute.** Fără 300–500 de rânduri reale cu norma corectă confirmată de el, nici pragurile,
  nici „9 din 10”, nici precizia la „sigur” nu se pot dovedi. E primul lucru de construit.
- **„9 din 10 cu preț” ține de catalog, nu de căutare.** Dacă norma nu există, motorul trebuie să spună asta. Cercetarea nu
  poate garanta procentul.
- **Scoaterea câmpurilor e veriga slabă**: materiale prescurtate, mărimi fără unitate („25”), Ø exterior vs DN. Fiecare
  expresie regulată își cere testele ei, pe rânduri reale.
- **Telefonul**: timpii de aici sunt de pe calculator. De măsurat pe un telefon obișnuit; la nevoie se caută numai în
  capitolul ales sau se lucrează pe bucăți.
- **Neverificat**: licențele Lunr, lunr-languages, fuzzysort, Snowball, Splink, dedupe, sqlite-wasm; mărimea pachetului
  MiniSearch; pluginurile QPS / PT15 din Orama; manualul eDevize; orice comparație a bibliotecilor pe datele noastre.
