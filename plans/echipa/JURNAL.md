# JURNAL — Echipa „Ofertare SCV 3”

Se scrie la fiecare pas. Cine reia lucrul (după o întrerupere) citește întâi acest fișier, apoi `SUPER_PROMPT.md` și `ARBITRAJ.md`.
Datele private (norme Deviz, listele lui) NU sunt aici; stau în contul lui și în spațiul de lucru `/home/claude/banc` (se reface din cont, vezi mai jos).

## 1 ianuarie 2027 — pornirea

**Ce a cerut Valentin:** aplicația de ofertare nu e ce se aștepta: prea puține prețuri, nu are încredere în prețuri, greu de folosit.
O vrea refăcută de la zero, cu prețuri **doar din Deviz**. Echipă de agenți, super-prompt, cercetare pe GitHub, Codex și OpenClaw
de pe laptop, arbitraj cu prag 9,9 și reluare până la notă.

**Starea de la care plecăm (aplicația veche, neschimbată din 4 dec. 2026):** `scv/ofertare/` (core v22, app v26).
În cont: 22.376 de norme în aplicație, 6.266 de potriviri verificate de mână; arhiva privată are 74.809 norme Deviz cu rețeta citită
(72.777 cu ore). Pe listele de instalații: cam 82% din poziții cu preț.

**Făcut azi:**
- `SUPER_PROMPT.md` (misiune, cerințe, reguli, echipă, buclă) și `ARBITRAJ.md` (8 criterii măsurabile, prag 9,9, poartă de precizie).
- Bancul de probă refăcut în `/home/claude/banc` (privat): `norme_app.json`, `arhiva.json`, `oferta.json` — trase din cont prin
  interogări al căror rezultat se salvează direct pe disc (nu trec prin tabelul de tranzit). Script: `/home/claude/banc/extrage.py`.
- Echipa pornită (runda R0): 2 cercetători (GitHub), omul cu datele (listele de pe laptop), arbitru de pornire pe aplicația veche,
  constructorul motorului nou (`scv/oferta3/motor.js`), arhitectul (`PROIECT.md`).
- Consultant independent, alt model (Codex, de pe laptopul lui): răspunsul în `cercetare/codex.md`. Am luat din el:
  evaluarea motorului cu etichetele ascunse, acoperirea „sigur” raportată separat, poarta de precizie în regulament.
- OpenClaw de pe laptop: rulează tot modele Claude; folosit ca al doilea cititor independent al planului.

**Cum se reface bancul după o întrerupere:** se trag din cont (Supabase, proiectul aplicației) documentul `norme` al aplicației,
normele din `bak.deviz_norme` cu rețeta citită și oferta în lucru; listele se recitesc de pe laptop cu scripturile din `plans/qa/laptop`.

**Seara (continuare):**
- Cercetarea e gata: `cercetare/potrivire.md` (motorul se scrie de mână, fără biblioteci; greul e alegerea între norme surori, deci reguli
  pe câmpuri și abținere), `cercetare/aplicatie.md` (metoda de scris în fișierul primit e bună; la `.xls` vechi se pierd căsuțe azi și
  se repară prin conversie completă; coloana „Preț unitar manoperă” și căsuțele de preț cu formulă sunt goluri de reparat; lucrul fără
  internet nu e testat azi).
- Bancul de liste refăcut: 395 de fișiere citite, 174 unice, 22.567 de poziții. Pentru constructori: 136 de fișiere, 18.868 de poziții.
  Pentru arbitri, ținute deoparte: 38 de fișiere, 3.699 de poziții.
- `PROIECT.md` (arhitect): fără unelte de build; aplicația nouă are spațiul ei în cont, din aplicația veche doar citește; prețul stă scris
  în ofertă; motor în fir separat; depozit pe aparat; ofertele vechi cu aceleași sume.
  Ținte de atingeri pe cele 8 sarcini: 7/8/7/2/6/2/3/3 (aplicația de azi: 11/30/18/3/13/9/3/3).
- Constructori porniți (valul 1): motor, Excel 1:1, P0 unelte de probă, P1 date, P2 ușa către motor, P3 oferta și socotelile, P4 ofertele vechi.
  Valul 2 (ecrane P5, P6 și probele P7) pornește după ce valul 1 predă.
- Problemele de siguranță a datelor găsite de arhitect sunt în nota privată a echipei (nu în repo); două dintre ele cer hotărârea lui Valentin.
- Hotărâri luate de șeful de echipă la întrebările arhitectului (Valentin le poate schimba): preț scris de el pe orice rând, marcat
  „pus de tine” — da; adaosul, rotunjirea și condițiile de lucru dispar ca butoane, rămâne tariful pe oră al ofertei; tariful de pornire =
  ținta lui pe zi de om ÷ 8, confirmat la prima deschidere; căsuța „lămurire” pe rând — da.

## Runde

| Runda | Ce s-a arbitrat | Nota (cea mai mică din trei) | Ce urmează |
|---|---|---|---|
| R0 | aplicația veche (nota de pornire) | în lucru | — |
