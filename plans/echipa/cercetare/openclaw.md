# Al doilea cititor independent (agent OpenClaw de pe laptopul lui Valentin) — 1 ian 2027

Întrebat pe SUPER_PROMPT.md și ARBITRAJ.md, fără date private. Răspunsul, neschimbat:

Am lucrat pe textele lipite în mesaj. Nu am deschis fișierele de pe disc și nu am modificat nimic.

**1. Cinci idei de algoritm**

1. **Citește rândul pe bucăți, apoi aplică reguli stricte.** Din rând scoți: ce lucrare e (țeavă, cot, robinet, montaj), materialul (PPR, PEHD), mărimile (D25, DN50, 350x250), clasa (PN20) și unitatea de măsură. Aceleași bucăți le scoți din cele 75.000 de norme. „Sigur” se dă doar dacă lucrarea, materialul, mărimea și unitatea se potrivesc toate. Dacă lipsește vreuna, poziția intră la „de verificat”.
2. **Alege întâi familia de norme, apoi mărimea.** Grupezi normele după textul fără cifre („țeavă PPR îmbinată prin sudură, D{x}”). Găsești familia, apoi mărimea exactă din ea. Dacă mărimea lipsește din familie, nu faci medie între mărimi vecine: poziția devine „de verificat”.
3. **Tipare învățate din cele 6.000 de potriviri.** Înlocuiești cifrele cu locuri goale: „Teava PPR D25 PN20” devine tiparul „Teava PPR D{} PN{}”, legat de o familie. Așa 6.000 de exemple acoperă mult mai multe rânduri decât la potrivire exactă.
4. **Notă de încredere reglată dinainte.** Calculezi pe laptop, o singură dată, o formulă simplă cu câteva semnale: diferența dintre prima și a doua normă, câte bucăți se potrivesc, unitatea, meseria. Pe telefon ajung doar câteva numere. Pragul pentru „sigur” îl alegi pe liste ținute deoparte, împărțite pe proiecte întregi, ca greșelile la „sigur” să rămână sub 0,5%.
5. **Două metode care trebuie să fie de acord, plus oprelisti.** Metoda pe cuvinte (cu sinonime: brățară = bridă) și metoda pe tipare trebuie să dea aceeași normă. La asta adaugi liste de oprire: rândul e doar material, altă meserie, sumă globală, capcanele cunoscute. Dacă una dintre oprelisti se aplică, poziția nu poate fi „sigur”.

**2. Cinci riscuri mari**

1. **90% poziții cu preț se bat cap în cap cu „zero greșeli”.** Presiunea va fi să cobori pragul. Măsoară din prima săptămână cât acoperi și cât de des greșești la fiecare prag și arată-i cifrele lui Valentin.
2. **Testarea pe date deja văzute.** Aceleași liste ajung să servească și la reglare, și la test. Ține deoparte liste pe care echipa nu le vede și pe care nu le schimbi până la arbitraj.
3. **Unitatea de măsură a normei** („100 m” față de „m”, „buc” față de „set”). O singură conversie greșită înmulțește prețul cu 100. Fă teste dedicate și pune verificarea față de normele surori ca plasă de siguranță.
4. **75.000 de norme private pe telefon.** Probleme: mărime, timp de încărcare și riscul de scurgere. Pregătește căutarea dinainte, comprimată, păstrată doar în Supabase cu acces pe cont. Pe telefon stă salvată local, niciodată pe Pages.
5. **Greșeli în cele 6.000 de etichete și arbitri prea asemănători** (Claude judecat tot de Claude). Verifică de mână un eșantion din etichete. Arbitrii să judece fără să vadă ce a propus aplicația.

**3. Ce aș schimba în regulament**

- **C2 cere o precizie care nu se poate măsura.** La 9,9 ai voie cu cel mult 0,1% greșeli la „sigur”. Cu ~150 de prețuri „sigur” în eșantion, o singură greșeală înseamnă 0,67%. Pune o țintă realistă: cel mult 0,5% greșeli, dovedit statistic (limita de sus a marjei), pe un eșantion de peste 1.000. Greșelile să se cântărească și după lei, nu doar după număr.
- **Teste ascunse.** La fiecare rundă: liste noi și câteva capcane noi, alese de arbitri, nu de echipă.
- **Cum se numără la C1:** ce e poziție se stabilește dinainte, în banc, nu de aplicație. Prețurile „de verificat” se numără separat.
- **Bare pe fiecare criteriu, nu doar media.** Media de 9,9 cere aproape perfect peste tot. Mai bine: C2 și C8 obligatorii, iar restul cu minim 9,5.
- **Un test real:** 30 de minute cu Valentin pe telefon, care să conteze în nota la C4.

**4. Idee de produs**

**„Întreabă proiectantul”**: cu o atingere, pozițiile neclare sau fără preț se adună într-un mesaj scurt pentru WhatsApp sau email. De exemplu: „Rd. 47 Cot tubulatură 350x250: ce grosime de tablă, izolat sau nu?” Răspunsurile se completează înapoi în ofertă. Pe partea „fără preț” asta rezolvă mai mult decât orice algoritm, iar Valentin pare mai profesionist în fața clientului.
