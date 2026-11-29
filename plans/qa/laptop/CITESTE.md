# Testul listelor de pe laptop (29.11.2026)

Rulează pe laptopul lui Valentin, în `%TEMP%\scvscan\liste`, doar citind fișierele lui.
- `liste.js` – citește toate listele cu `imp.js` de pe site (exact ca aplicația) → `out/liste.jsonl`
- `compact.js` – denumiri unice + rânduri → `out/compact.json`
- `pret.js` – copie a prețuirii din `app.js` (tarif, normă după simbol / familie, „Idem”), cu datele contului exportate din aplicație (`out/date.json`, nu e în repo) → `out/r_pret.json`
- `raport.js`, `final.js` – tabelul pe liste; `lipsa*.js` – ce rămâne fără preț, pe familii
- `prod.js` – produsele din liste, în formatul „Adaugă produse”
Datele contului și rezultatele nu se pun niciodată în repo.
