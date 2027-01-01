# REGULAMENT DE ARBITRAJ — „Ofertare SCV 3”

**Prag: 9,9 din 10. Sub 9,9 nu se aprobă.** Arbitrii spun ce nu e bine, echipa repară, se testează și se arbitrează din nou.

## Cine arbitrează

- Trei arbitri **independenți**: nu au scris cod în versiunea arbitrată și nu-și văd notele între ei.
- Când laptopul lui Valentin e pornit, unul dintre arbitri este **alt model** (Codex), ca să nu se noteze Claude pe Claude.
- Nota rundei = **cea mai mică** dintre cele trei note finale.
- Un arbitru nu dă o notă pe care nu o poate dovedi cu o măsurătoare, un test rulat de el sau exemple concrete.
  Cifrele raportate de constructori nu se iau de bune: arbitrul le rulează din nou sau le verifică prin sondaj.

## Criterii, măsurători și note

Nota finală a unui arbitru = media ponderată a celor 8 criterii (ponderile în paranteză).

### C1. Câte poziții primesc preț (20)
Măsurat pe bancul de probă (listele reale de instalații ale lui Valentin) și separat pe oferta lui în lucru.
Poziție = rând cu cantitate și unitate de măsură (titlurile și notele nu se numără). Ce e poziție se stabilește dinainte,
în banc, la fel pentru orice versiune — nu de aplicația arbitrată.
- `p` = procentul pozițiilor cu preț pus automat din Deviz (se ia cea mai mică valoare dintre banc și oferta în lucru).
- Nota = 10 dacă `p ≥ 90`; altfel `10 − (90 − p) × 0,5`.
- Se raportează alături și procentul din pozițiile de manoperă (fără sume globale, transport, doar procurare) — informativ, nu intră în notă.

### C2. Prețurile sunt corecte (25)
Eșantion orb de cel puțin 1.000 de prețuri puse automat, din care cel puțin 600 marcate „sigur” (jumătate alese după valoare mare
în ofertă, jumătate la întâmplare, trase și pe familii de lucrări: țevi, armături, obiecte sanitare, tubulatură, echipamente,
izolații, probe …). Eșantionul se trage din **listele ascunse** (vezi mai jos), pe care constructorii nu le-au văzut.
Fiecare arbitru judecă rândul din listă față de textul normei, **fără să vadă** cât de sigură s-a declarat aplicația:
aceeași lucrare, aceeași mărime/clasă, aceeași unitate?
Un rând e greșit dacă cel puțin doi arbitri îl dau greșit; cu un singur vot se rezolvă pe textul normei și se notează în raport.
- `e_s` = limita de sus (95%) a procentului de greșeli dintre prețurile „sigur” (cu 0 greșeli din 600, limita e 0,5%);
  `e_v` = procentul de greșeli dintre cele „de verificat”; `v` = cât la sută din valoarea în lei a eșantionului e pe rânduri greșite.
- Nota = `10 − 2 × max(0, e_s − 0,5) − 0,1 × e_v − max(0, v − 1)`.
- **Capcanele cunoscute** (`capcane.json`: boiler, perdea de aer, split, colector, manometru, grup electrogen, priză de aer ș.a.),
  plus câteva capcane noi alese de arbitri la fiecare rundă, trebuie să treacă toate. Una picată ⇒ nota la C2 nu poate depăși 8.
- **Poartă de precizie** (nu se compensează cu alte criterii): dacă procentul de greșeli la „sigur” trece de 1% sau o capcană
  iese „sigur” cu normă greșită, runda e respinsă indiferent de medie.
- Motorul de căutare se măsoară cu potrivirile verificate **ascunse** pentru rândul testat (altfel acordul e 100% din construcție).
  Se raportează separat câte poziții sunt „sigur” și câte „de verificat”.

### C3. Dovada prețului (15)
Pe 30 de prețuri alese la întâmplare, în aplicație: se văd codul normei, textul normei lângă rândul din listă, orele,
calculul în lei, nivelul de siguranță, poziția față de normele surori (în bandă / sub / peste) și variantele?
„Verifică după bani” ordonează după sumă, arată procentul din bani verificat, iar confirmarea rămâne salvată?
- Se pleacă de la 10; fiecare element lipsă sau greșit scade `10 / (30 × 7)` pe preț; „Verifică după bani” nefuncțional: −3.

### C4. Ușor de folosit (15)
Opt sarcini, fiecare pe telefon (390×844) și pe laptop (1280×800), făcute de un om care n-a mai văzut aplicația:
1. ofertă din Excel → prețuri → Excel descărcat; 2. ofertă de mână cu 5 rânduri; 3. ofertă pe capitole;
4. „nu ofertez” pe o poziție; 5. ofertez doar ventilația dintr-o listă mixtă; 6. schimb norma unei poziții din variante;
7. șterg o ofertă (cu protecție); 8. găsesc o ofertă veche după client.
Pentru fiecare: dusă la capăt fără blocaj (−0,4 dacă nu), fără derulare pe orizontală pe telefon (−0,1), butoane de minimum 44 px și
text de minimum 16 px în câmpuri (−0,1), cuvinte pe înțeles, fără jargon (−0,1), nu mai mult de numărul-țintă de atingeri (−0,1).
Aspect: curat, profesionist, fără aglomerație (până la −1, cu capturi de ecran ca dovadă).

### C5. Excel 1:1 (10)
Pe toate fișierele din banc: fișierul exportat are aceleași rânduri, aceeași ordine și aceleași texte ca lista primită,
prețurile sunt completate, totalurile recalculate dau aceleași sume, fișierul se deschide fără erori.
- Nota = `10 − 10 × (fișiere picate / fișiere)`; fiecare fișier picat se numește.

### C6. Fără erori și rapid (5)
Toate testele automate trec (Chromium și WebKit, telefon și laptop); nicio eroare în consolă în cele opt sarcini;
o listă de 1.000 de poziții primește prețuri în cel mult 3 s pe laptop și 8 s cu procesorul încetinit de 4 ori;
după prima deschidere merge și fără internet.
- Fiecare cerință neîndeplinită: −1; fiecare test picat: −0,5.

### C7. Învață de la el (5)
Confirm sau schimb norma unui rând → o listă nouă cu același text primește singură acea normă, marcată „verificat de tine”.
Setul de nume echivalente (`echivalente.json`: brățară = bridă ș.a.) trece.
- Nota = 10 × (cazuri trecute / cazuri).

### C8. Datele lui sunt în siguranță (5)
Nicio dată Deviz, listă sau dată de cont în repo ori pe Pages (căutare automată după texte de normă cunoscute);
fără parolă nu se poate citi nimic din cont; copie de siguranță înainte de scrieri; ștergerea e protejată;
ofertele existente se deschid cu aceleași sume.
- Orice scurgere de date ⇒ nota 0 la C8 și runda e respinsă indiferent de medie. Restul cerințelor: −2 fiecare.

## Liste ascunse și bare pe criterii

- O cincime din listele reale (alese pe fișiere întregi) stă deoparte în `/home/claude/banc/ascuns/`: constructorii nu le deschid,
  nu reglează nimic pe ele; doar arbitrii măsoară pe ele. C1 și C2 se dau pe listele ascunse.
- Media de 9,9 nu ajunge singură: **niciun criteriu sub 9,5**, iar C2 și C8 au porți care resping runda.
- Aprobarea finală cere și proba lui Valentin: o jumătate de oră pe telefonul lui, cu o listă adevărată. Ce îl încurcă pe el
  se trece la C4 ca blocaj, oricât de bine ar fi ieșit testele automate.

## Ce predă fiecare arbitru (`runde/Rn/arbitru-k.md`)

1. Tabel: criteriu · măsurătoare · notă · dovada (comanda rulată, fișierul, exemplele).
2. **Nota finală** (două zecimale).
3. **Ce nu e bine**: listă ordonată după câte puncte costă, fiecare cu: unde, exemplu concret, ce ar însemna „reparat”.
4. Ce nu a putut verifica și de ce.

## Ce face echipa cu notele

- Nota rundei și lista unită „ce nu e bine” se scriu în `JURNAL.md`.
- Dacă două runde la rând nota nu crește, șeful de echipă schimbă abordarea (nu mai repară pe bucăți) și scrie de ce.
- Dacă o măsurătoare arată că un criteriu **nu poate** ajunge la 10 fără a încălca o cerință a lui Valentin
  (de exemplu 90% poziții cu preț doar din Deviz), se spune lui Valentin imediat, cu cifre; nu se schimbă regula pe ascuns.
