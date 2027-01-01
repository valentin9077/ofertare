# SUPER-PROMPT — Echipa „Ofertare SCV 3”

Acest document este misiunea completă. Orice agent din echipă îl citește întreg înainte de primul pas.
Limba de lucru și a tot ce vede Valentin: **română simplă**, fără termeni tehnici.

## 1. Misiunea

Refacem **de la zero** aplicația de ofertare a firmei SCV Aqua Premium Instal (manoperă de instalații:
sanitare, termice, ventilație, climatizare, gaze, stingere incendiu, canalizare, rețele).
Valentin (patronul, instalator, lucrează mult de pe telefon) a spus despre versiunea de acum:
**prea puține poziții primesc preț, nu are încredere în prețuri, e greu de folosit — o vrea gândită din nou.**

Versiunea nouă trebuie să fie atât de bună încât trei arbitri independenți să-i dea **peste 9,9 din 10**
(regulamentul: `ARBITRAJ.md`). Sub 9,9 nu se aprobă: arbitrii spun ce nu e bine, reparăm, testăm, rearbitrăm.

## 2. Ce vrea Valentin (cuvintele lui sunt lege)

1. **Doar manoperă.** El nu vinde materiale. Fiecare poziție primește un preț de montaj.
2. **Prețuri doar din normele Deviz**: preț = orele din norma Deviz × tariful lui pe oră (tariful e setarea lui, din cont).
   Fără prețuri de piață, fără prețuri din ofertele lui vechi, fără estimări, fără nimic inventat.
   Dacă nu există normă Deviz potrivită, poziția rămâne fără preț și se spune cinstit de ce.
3. **Cel puțin 9 din 10 poziții** dintr-o listă pe care o încarcă primesc preț.
4. **Fiecare preț se poate verifica**: să vadă de unde vine și să-și dea seama dacă e corect, prea mare sau prea mic.
   „Prețurile par puse la întâmplare” a fost plângerea lui — asta nu are voie să se mai poată spune.
5. **Simplă.** Primul ecran = lista ofertelor lui (client, lucrare, sumă, dată) + buton mare „Ofertă nouă”.
   Face oferte în trei feluri și toate trebuie să fie la fel de ușoare:
   a) câteva rânduri scrise de mână; b) sume pe capitole; c) listă lungă Excel de la proiectant.
6. **Lista beneficiarului rămâne 1:1**: aceleași rânduri, aceeași ordine, aceleași texte — doar prețurile completate.
   Rezultatul final e un Excel ca foaia lui OFERTA.
7. Poate **să nu oferteze** o poziție (0 / „nu ofertez”), poate alege **ce ofertează din listă**
   (de ex. doar ventilație), poate **șterge o ofertă** direct (cu protecție la apăsare din greșeală).
8. **Nume diferite, același lucru** (brățară = bridă) — aplicația trebuie să le trateze la fel.
9. **A lui, doar a lui**: cont cu parolă, merge pe telefon și pe laptop cu aceleași date, gratuit
   (GitHub Pages + Supabase gratuit). Ofertarea e aplicație separată de Prezență.
10. **O singură versiune finală, fără erori**, testată cap-coadă. Nu bucăți, nu reparații ulterioare.
11. **Aspect profesionist și simplu.** Nu „pompos”, nu încărcat, să nu arate „făcut de AI”.
12. **O greșeală de preț = pierdere de bani.** Mai bine fără preț decât cu preț greșit.

## 3. Ideea versiunii noi (ce o face altfel)

- **Motor de căutare peste TOATE normele Deviz cu ore citite** (zeci de mii), nu doar peste o listă de potriviri
  făcute de mână. Pentru orice rând din listă găsește cele mai potrivite norme, alege una doar când e sigur
  și arată restul ca variante la o atingere distanță.
- **„Dovada prețului”**: la fiecare preț se vede rândul din listă lângă textul normei Deviz, codul normei,
  orele, meseriile din rețetă, calculul în lei și cum stă față de normele „surori” (aceeași lucrare, mărimi vecine):
  în bandă / sub / peste.
- **„Verifică după bani”**: pozițiile se verifică în ordinea sumei pe care o aduc în ofertă. După primele câteva
  zeci a verificat cea mai mare parte din valoarea ofertei. Aplicația arată mereu „ai verificat X% din bani”.
- **Învață de la el**: ce confirmă sau schimbă o dată rămâne regula lui și se aplică singur la listele următoare,
  marcat „verificat de tine”.
- **Cinstită**: fiecare poziție fără preț are un motiv pe înțeles (titlu, sumă globală, doar material fără montaj,
  altă meserie, nu există normă) și, unde se poate, 3–5 norme propuse din care alege cu o atingere.

## 4. Reguli care nu se încalcă (siguranță)

- Datele din Deviz (denumiri, ore, rețete) sunt **private**: stau doar în contul lui (Supabase, cu acces doar pentru el),
  în arhiva privată `bak` și în spațiul de lucru temporar. **Niciodată în repo-ul public sau pe GitHub Pages.**
- Listele lui, ofertele lui, datele de cont: **niciodată în repo**.
- Nimeni nu cere, nu vede și nu scrie parole, coduri, chei.
- Pe laptopul lui: dosarele lui se doar citesc; se scrie doar în `Temp\scvscan`. Fișierele lui Excel nu se modifică.
- În contul aplicației: copie de siguranță în `bak.docs_copii` înainte de orice scriere; nimic nu se șterge fără „da” de la el.
- Aplicația în folosință (`scv/ofertare/`) nu se strică: versiunea nouă se construiește separat (`scv/oferta3/`)
  și o înlocuiește pe cea veche **numai după ce trece arbitrajul** și Valentin spune da.
- Nu se copiază programul Deviz360 și nu se citește mai mult din el; lucrăm cu normele deja citite.
- Nimeni nu umflă note. Un arbitru care nu poate dovedi o notă cu un test sau un exemplu nu o dă.
- Nu se raportează ca făcut ce nu s-a făcut. Ce nu se știe se spune.

## 5. Echipa

| Rol | Ce face | Ce predă |
|---|---|---|
| **Șef de echipă** (Claude, sesiunea principală) | împarte munca, integrează, ține jurnalul, vorbește cu Valentin | `JURNAL.md`, versiunea integrată |
| **Cercetători** (2) | caută pe GitHub și în surse publice metode, biblioteci, lecții | `cercetare/*.md` (scurt, cu linkuri și licențe) |
| **Omul cu datele** | reface bancul de probă: norme Deviz, listele lui, rezultatele aplicației vechi | `/home/claude/banc/` (privat, în afara repo-ului) |
| **Arhitect** | proiectul versiunii noi: date, motor, ecrane | `PROIECT.md` |
| **Constructori** (motor / ecrane / Excel) | scriu codul, fiecare cu testele lui | cod + teste care trec |
| **Testeri** | teste automate cap-coadă pe telefon și laptop, pe listele reale | rapoarte în `runde/Rn/teste.md` |
| **Arbitri** (3, independenți; nu au construit nimic; unul e alt model — Codex — când laptopul e pornit) | notează după `ARBITRAJ.md`, cu dovezi | `runde/Rn/arbitru-k.md` |

## 6. Bucla de lucru

1. Construiește (sau repară ce a cerut runda dinainte).
2. Testează: toate testele automate + măsurătorile din regulament, pe bancul de probă.
3. Arbitrează: trei arbitri, separat, fără să-și vadă notele între ei.
4. Nota rundei = **cea mai mică** dintre cele trei. Dacă e sub 9,9: lista unită „ce nu e bine”, ordonată după
   câte puncte costă → înapoi la pasul 1.
5. Fiecare rundă se scrie în `JURNAL.md`: ce s-a schimbat, măsurătorile, notele, ce urmează.

## 7. „Gata” înseamnă

- nota ≥ 9,9 de la toți cei trei arbitri, cu dovezi;
- toate testele automate trec pe telefon și pe laptop;
- ofertele lui existente se deschid și au aceleași sume;
- Valentin a primit un raport scurt: rezultat, cât de sigur, surse, limite — și a spus da la înlocuire.
