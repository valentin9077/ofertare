# STARE – Ofertare SCV v2 (se actualizează la fiecare pas)
- 15.11 12:05 Pornit. Cercetarea din 15.11 (raport în conversație) e baza. Plan: plans/2026-11-15-oferta-v2.md.
- Mediu de test: /home/claude/qa (serve.sh pe :8765 servește docs/, harness.py cu mock Supabase).
- Branch de lucru: claude/oferta-v2-wip (NU se publică). Deploy: claude/work-quotation-app-bv6cv → docs/.
- 12:20 T2+T3 GATA (commit 04a3d9b): familii noi bideu/solar/dedurizator/slit, sinonime, normHint(cod). Test: plans/qa/test_core.js 36/36. Regresie pe 2.696 texte din exemple: 23 schimbări, toate corecte.
- 12:27 T1 GATA: piata.json 121 → 164 repere (43 noi cu surse, n, data; 10 vechi au primit familie). Test: plans/qa/test_piata.js 9/9.
- URMEAZĂ: integrare normHint în priceItem/classify când textul nu are familie (T3 rest), apoi T4+T5 (semafor, interval, termometru, fișa „De ce acest preț?”).
- Unelte de test copiate în plans/qa/ (mock-supabase.js, harness.py, serve.sh, test_*.js). Pornire: plans/qa/serve.sh (servește docs/ pe :8765).
- 12:50 T3 rest GATA (cod de normă în priceItem). T4+T5 GATA: semafor (bordura stânga), linie „Piață: min–max · din N surse” + sub/în/peste piață, fișa „De ce acest preț?” (sursa, piața cu linkuri, prețurile tale vechi), filtrul „De lucrat”. Test UI plans/qa/ui_flow.py 7/7.
- 13:00 T6+T7 GATA: „Rotunjire, adaos și condiții” (acces greu +10/+20%, urgent +25%, noapte/sărbători +50%; st.cond; adaosul total = compunere, nu se adună de două ori), linie „Condiții:” în foaie, bară jos cu total fără/cu TVA și câte poziții au preț. Test plans/qa/ui_cond.py 9/9.
- 13:20 T8+T9 GATA: verificare cu lucrări uitate după tipul lucrării (brățări/suporți, căciulă ventilație, colțare, filtru și kit evacuare la centrală, grup de siguranță la boiler, ANRE la gaze) + sumă pe aparat pe capitol (sanitare/obiect, termice/calorifer, hidranți/cutie) față de mediana ofertelor tale sau oferta din 27.07.2026; doar când ~tot are preț. window.OFAPP pentru teste (doar citire). Test plans/qa/ui_chk.py.
- 13:35 T10 GATA: piata.json.material (50 prețuri de raft: PPR, multistrat, cupru, PVC, fitinguri PPR, cu marcă și sursă), filtrul „Materiale” în Prețurile mele + fișa materialului (cu/fără TVA), secțiunea „Material, orientativ” în „De ce acest preț?” la țevi. Test plans/qa/ui_mat.py.
- 14:10 T11 în lucru: compatibilitate oferte vechi (ui_compat.py 5/5: sume identice), toate testele UI și pe WebKit (Safari), verificare pe laptop 1280×800 (bara de jos aliniată la coloană), versiuni noi pentru telefoane (app.css v6, core.js v7, app.js v8, cache scv-v14), test Excel ui_xl.py 11/11 (subtotal, TVA, anexă, oferta scurtă, formule recalculate în LibreOffice = aceleași sume). piata.json readus la formatul inițial (în istoric apar doar adăugiri). Recenzie independentă pornită pe diferența față de producție.
- 15:20 Recenzie independentă: 9 probleme confirmate, toate rezolvate:
  1) condițiile (acces/urgență) se aplică și rândurilor scrise de mână (nu și reducerilor cu minus); în Excel prețul unitar e cel cu condiții;
  2) codul de normă nu mai trece peste o lucrare recunoscută din text (ex. demontare);
  3) intervalul de piață de pe card = cel din surse (se înmulțește doar la „zeci m / sute m”);
  4–5) centrala de detecție gaz → gaze, kit evacuare → nerecunoscut ca înainte, panouri fotovoltaice / suport / set racordare ≠ panou solar termic;
  6) tabelul de coduri refăcut doar din coduri verificate: lista ta Cez (39 de coduri cu descriere), devizul Sânpetru, devize F3 publice. SF04 = probă canalizare, SF05 = spălare, IC39 = distribuitor, SA03/SA04 = zincat cu diametru din literă, SA14 = PP-R; scoase SA01A, SA10/12, SA43, IC07A (neconfirmate);
  7) adaosul fără condiții se păstrează exact (7,125 rămâne 7,125);
  8) referința de material la cupru pe diametrul exterior (15 ≠ 22);
  9) verificarea: kit evacuare găsit și după nume; grup de siguranță doar la boiler.
  În plus: condiții vechi agățate după o schimbare pe versiunea veche nu se mai arată; „colțar” la profile de faianță/termometre nu mai e robinet; moloz rămâne ca înainte; dedurizare cu reper propriu; indicatorii ținuți minte pe ofertă (mai repede).
  Teste: core 44/44, piata 9/9, condiții 5/5, UI 7+9+8+5, compatibilitate 5/5, Excel 11/11, remedieri 9/9 – Chrome și WebKit, telefon și laptop. Corpus 2.696 texte: 40 de schimbări față de producție, toate corecte.
- 16:05 Recenzia a doua și a treia: excluderile (centrală de detecție, panou fotovoltaic, colțar de faianță) mutate într-o verificare separată, doar lângă cuvântul cheie – cuvântul cheie rămâne primul, ca în producție. Test nou plans/qa/test_clasif.js: 41 de descrieri + tot corpusul comparat cu producția (23 de schimbări, toate aprobate). Verdict recenzent: „ship after one fix” → fix făcut. Toate testele trec (Chrome + WebKit, telefon + laptop). PUBLICAT.
- 28.11 Prețuri doar verificate (cerut de Valentin): aplicația pune preț DOAR din prețurile lui – „Puse de mine”, „Catalogul meu” și ofertele vechi sigure (s = "s").
  Scoase din prețuri și de pe ecran: reperele de piață și prețurile de material (piata.json → plans/arhiva/, nu se mai încarcă și nu se mai publică), bugetele de antreprenor (ref2.pts),
  prețurile „de verificat” din situații vechi (ref, s = "p"; 509 rânduri). Documentele din cont (ref, ref2) NU au fost modificate: rândurile doar nu mai sunt citite.
  Ofertele în lucru nu se schimbă singure: dacă au prețuri din sursele scoase, apare propunerea „N poziții au preț din surse neverificate” (isGone în app.js), cu „Vezi diferența” și „Aplică”.
  La „Produse din listele tale” nu se mai arată prețul de material. Normele de deviz rămân sugestie lângă poziție. core.js neatins (MV tot 3). sw.js: scv-v20.
  Teste: core 40+44, condiții 5, plans/qa/ui_surse.py 28/28 (cu datele reale), ui_norme 0 erori, ui_flow/ui_cond/ui_xl/ui_chk/ui_fix cu SEED=<cont cu catalog> toate trecute.
  test_piata.js (7/9) și test_clasif.js (48/97) picau la fel și înainte de schimbare (teste vechi, rămase în urma datelor).
- 28.11 seara – Două liste și preț din norma de deviz (ales de Valentin: „Prețurile mele + norme”, apoi „două: deviz și prețurile mele”):
  „Prețurile mele” are doar două liste: Prețurile mele (puse de el + catalog + oferte vechi sigure, la un loc, pe familii) și Norme de deviz.
  „Toate lucrările”, „De pus preț” și „Produse din listele tale” nu mai apar ca liste; lucrările/produsele cu preț sau cu normă se găsesc la căutare. Nimic șters din cont.
  Preț pus singur: întâi prețurile lui; unde nu are niciunul și poziția are normă → ore × tarif (autoPrice/normFill, nivel 6 „din normă”, galben, de verificat). Doar cu tariful pus în „Firma mea”.
  Ofertele în lucru: propunerea include și pozițiile fără preț care au acum normă (s.nk = normele văzute la ultima potrivire). Nu se schimbă nimic fără „Aplică”.
  Teste: core 40+44, condiții 5, ui_surse 30/30 (cifrele ies la fel ca simularea separată /tmp/sim5.js), ui_norme fără erori, ui_flow/cond/xl/chk/fix cu și fără norme: toate trecute.
- 02.12 Prezență: subantreprenori (cerut de Valentin) – listă separată S.subs (id „b…”), fără salariu, fără Salarii/alarme/pontaj contabil.
  Zilele lor în aceleași foi luni/AAAA-LL (marks „P” + site); Azi (secțiune proprie + fișă), Luna (tabel cu începutul șantierului, „Cât au lucrat și unde”, Excel),
  Șantiere (zile subantreprenori, fără cost; raport Excel), Setări (adăugare, oprire, ștergere doar fără zile + STERGE). Salvare cu pullFirst (împacă telefon + laptop).
  Marius: salariu nou 6.500 / 9.994 de la 2026-12-01 (scris direct în bază). Teste /home/claude/work/test_subs.py: 44/44 Chrome + WebKit; calculele angajaților identice cu versiunea veche. sw.js: scv-v28.
- 14.12 Prezență: tabelele din Luna își păstrează locul la orice redesenare (TWX pe tab+lună; prima deschidere a lunii curente arată ziua de azi);
  butonul „↶ Anulează” în antet: fiecare clic/schimbare care modifică S, L sau o lună intră în UNDO (max 40, 1 oră, doar în memorie – se golește la închidere);
  anularea refuză dacă documentul s-a schimbat între timp (comparație JSON cu chei sortate). Salvarea era deja imediată (cache local + trimis în 250 ms + la ascundere/închidere).
  Teste /home/claude/work/test_undo.py 30/30 + test_subs.py 44/44, Chrome + WebKit. sw.js: scv-v39.

## 30 dec 2026 – Prezență: concediul de odihnă de la data angajării (scv-v40)
- Fila Concedii: tabelul socotește dreptul de la data angajării, în raport cu perioada lucrată (cum scrie în CIM): zile/an ÷ 12 × luni lucrate; luna angajării/plecării se pune dacă omul a fost angajat ≥ 15 zile din ea. Coloane: Rămase, Drept <an>, Ani trecuți (dreptul anilor dinainte, de la angajare), Folosite (CO din aplicație de la angajare + „Zile CO luate înainte de aplicație”), Angajat la.
- Implicit 21 zile/an (toate CIM-urile SCV spun 21), nu 20. Câmp nou pe om: coIn = zile CO luate înainte de aplicație.
- Datele de angajare din Revisal/CIM trecute în app/settings; Crețu rămân pe 19.11 (CIM spune 17.11 – de schimbat doar dacă vrea, schimbă plata pe noiembrie).
- Test: /home/claude/work/test_co.py (12 verificări, Chrome).

## 30 dec 2026 (seara) – Prezență scv-v41
- Concediul: se pun doar lunile lucrate ÎNTREGI (angajat de la prima până la ultima zi lucrătoare a lunii) – Valentin: „15 zile e puțin”. Luna angajării/plecării la mijloc nu se pune.
- „Închide un an” (fila Concedii, ascuns într-un <details>): scrii anul în căsuță + Închide anul → S.coInch[an]=data; toți la 0, din anul următor pornesc de la 0 (ani trecuți și „luate înainte de aplicație” nu se mai socotesc). Redeschide tot cu anul scris. Nu există buton care să închidă fără anul scris.
- Sărbătorile legale 2027 adăugate în DEF_HOL (17 zile; Paște 2 mai, Rusalii 20 iun). Înainte lipseau – 1, 6, 7 ian 2027 ar fi fost socotite zile lucrătoare.
- Test: /home/claude/work/test_co2.py (16 verificări, pe copia datelor reale din 30 dec).

## 30 dec 2026 (seara târziu) – Prezență scv-v42
- Registru de concediu pe om (coLedger): an cu an de la angajare; sold = rămas din anul trecut (0 dacă anul trecut e închis) + drept; fiecare zi CO consumă soldul; partea de zi fără sold = „concediu neacoperit”: NU se plătește (se scade din salariu ca o absență) și nu mai micșorează soldul. Închiderea unui an nu schimbă plata zilelor din acel an.
- Salarii: „Zile scăzute” include concediul neacoperit; și în Excelul de plăți.
- Setări → om angajat înainte de 2026: bifa „Concediul din anii dinainte de 2026 e la 0” (e.coZero=2025). Bifată la Cristi (cerut de Valentin: pe 2025 are 0).
- Tabel Concedii: Ani trecuți = sold net rămas; Folosite = zile plătite (+ „x neplătite” sub ele).
- Teste: /home/claude/work/test_co3.py (15) + test_co2.py (16), pe copia datelor reale.

## 30 dec 2026 (noaptea) – Prezență scv-v43
- Concediul se strânge LUNAR: la începutul fiecărei luni lucrate întregi +21/12 = 1,75; ce nu folosește trece mai departe. Zilele CO peste soldul strâns se scad din salariu.
- Excepție: la Salarii, pe om și pe lună, bifa „Îi dau concediul în avans pe <luna>” (months[ym].coOk[emp]=true): zilele se plătesc, soldul scade sub 0 și se recuperează din lunile următoare (închiderea anului îl aduce la 0).
- Tabel Concedii: „Are acum” = sold la sfârșitul lunii curente; „Drept <an>” = cât strânge pe tot anul; sub Folosite: „x neplătite”, „din care x în avans”.
- Teste: /home/claude/work/test_co4.py (13) + test_co3.py (15) + test_co2.py (16).
