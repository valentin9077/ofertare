# Sfatul consultantului independent (Codex, alt model) — 1 ian 2027

Întrebat pe SUPER_PROMPT.md și ARBITRAJ.md, fără date private. Răspunsul lui, neschimbat:

## 1. Cinci idei de algoritm

1. **Curățare atentă a textului:** uniformizați diacriticele, unitățile și scrierile („Ø25”, „D25”, „25 mm”), păstrând textul original. Extrageți separat tipul piesei, dimensiunile, materialul, clasa și unitatea.
2. **Căutare în două trepte:** filtrați întâi după categorie și unitate, apoi căutați în catalogul complet cu potriviri de cuvinte și sinonime. Folosiți cele 6.000 de etichete pentru lexicon și reguli, cu exemplele ținute separate pentru evaluare.
3. **Dimensiunile ca reguli tari:** cereți concordanță la dimensiunile esențiale și penalizați contradicțiile de material, clasă sau tip. Nu lăsați un titlu lexical asemănător să compenseze o dimensiune greșită.
4. **Scor calibrat și abținere:** combinați scorul candidatului, distanța față de următorul candidat și istoricul de erori pe categorie. „Sigur” doar peste praguri validate separat; altfel „de verificat” sau fără propunere.
5. **Evaluare pe cazuri dificile:** împărțiți etichetele pe familii și liste, nu aleatoriu pe rânduri. Măsurați precizia nivelului „sigur”, acoperirea și abținerea pe dimensiuni rare, sinonime și capcane; revizuiți pragurile după fiecare eroare gravă.

## 2. Cinci riscuri și măsuri

1. **Scor mare, normă greșită:** în special la dimensiuni apropiate. Puneți dimensiunile critice înaintea scorului lexical și abțineți-vă la contradicții.
2. **Etichete puține sau părtinitoare:** 6.000 pot să nu acopere catalogul. Măsurați separat familiile rare și nu generalizați automat o corecție la texte doar asemănătoare.
3. **Test contaminat:** aceeași lucrare sau formulare ajunge în antrenare și evaluare. Separați pe proiecte/șabloane și păstrați un set orb neatins.
4. **Pragul de 90% împinge la prețuri riscante:** numărul de poziții nu spune câtă manoperă e potrivită. Raportați acoperirea separat pentru nivelul „sigur”; nu transformați propunerile în preț automat ca să atingeți ținta.
5. **Date și performanță pe telefon:** catalogul și cache-ul pot expune date sau bloca interfața. Index local compact, acces izolat, import/export testat offline și căutare în fundal cu răspuns rapid.

## 3. Regulamentul

Aș separa **corectitudinea de acoperire**: nivelul „sigur” se notează după precizie pe eșantion orb, cu prag minim explicit (de pildă 99% și limită inferioară de încredere), iar acoperirea se raportează separat. „De verificat” se măsoară prin rata de erori și utilitatea variantelor, fără penalizarea abținerii. În C2, eșantionați proporțional și pe familii, raportați intervale de încredere și cereți ca nicio capcană critică să nu fie clasificată „sigur” greșit. Publicați formula și numitorii înainte de rundă. Scorul agregat nu poate compensa eșecul pragului de precizie.

## 4. Idee de produs

**Mod „ofertă rapidă” cu dictare și completare asistată:** instalatorul spune rândurile pe telefon; aplicația le pune în tabel editabil, atașează cantitate/unitate și marchează ce a înțeles sigur ori cere o clarificare scurtă.