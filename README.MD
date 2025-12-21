[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/W4jwxHpx)
# Tema de iarna: **Forest Intelligence Explorer**

## Context

In aceasta tema veti lucra cu date SUMAL 2.0 (transporturi de material lemnos) expuse prin **ZebraHack Data API**. Daca ati participat la hackathon, veti recunoaste o parte din concepte; daca nu, nu este nici o problema — documentatia API-ului si cerintele de mai jos sunt suficiente pentru a porni.

Obiectivul este sa construiti o aplicatie care nu doar "afiseaza date", ci ajuta un utilizator sa puna intrebari si sa obtina raspunsuri: unde, când, cine si ce se transporta, ce tipare apar si ce merita investigat.

Tema are doua idei‑cheie:

1. **Folositi doua API‑uri**: ZebraHack Data API + inca un API public (la alegere) pentru a imbogati/explica datele.  
2. **Libertate de proiectare**: alegeti un use‑case clar (jurnalism civic, analiza operationala, educatie, transparenta) si construiti o experienta utila, nu doar o pagina cu grafice.

Puteti explora si temele propuse la hackathon pentru inspiratie, dar nu este obligatoriu sa le urmati. Le gasiti la https://zebrahack.iqnox.tech/#challenges. 

---

## ZebraHack Data API (API #1)

- Documentatie: https://zebrahack.iqnox.tech/api-docs/  
- Server: `https://zebrahack.iqnox.tech/api`  
- Autentificare: trimiteti header-ul `X-App-Key: tema4-tw` la fiecare request.

Idei de endpoint‑uri utile (nu trebuie sa le folositi pe toate):

- `GET /companies` (cautare/filtrare emitent/destinatar, plus `center` si `radius_meters`)  
- `GET /routes` (geometrii GeoJSON pentru transporturi, specii, volum)  
- `GET /insights` + `GET /insights/range` (agregari pe zile/ore/specii)  
- `GET /area/companies`, `GET /area/transports` (analiza pe viewport/bbox)  
- `GET /heatmap`, `GET /heatmap/operators` (agregari rapide pentru harti/zoom)  
- `GET /network/company`, `GET /network/edge` (relatii intre companii)

---

## API public (API #2) - alegeti unul si integrati-l

Alegeti un API care adauga context sau utilitate. Exemple (fara chei sau cu chei usor de obtinut):

- **Reverse geocoding / locatii**: Nominatim (OpenStreetMap) sau alt serviciu de geocodare, pentru a transforma coordonate/bbox in nume de localitati/judete.  
- **Vreme / conditii meteo**: Open‑Meteo, pentru a corela activitatea cu precipitatii/temperatura pe zile.  
- **Calendar & sarbatori**: un API de sarbatori (ex.: public holidays) pentru a explica variatii (weekend/holiday effects).  
- **Enciclopedic / entitati**: Wikipedia/Wikidata pentru a "explica" companii sau termeni (atentie la calitatea datelor).

Regula: integrarea trebuie sa fie vizibila in produs (nu doar un fetch intr-un colt). Daca API-ul #2 cade, aplicatia trebuie sa ramâna utilizabila, cu un mesaj clar.

---

## Cerinte generale (deliverables)

- O aplicatie web care ruleaza local si este publicata online (ca pana acum, asta se intampla automat, iar link-ul din dreapta sus din repository va duce direct la site).
- O pagina "Home" / landing (statica sau dinamica) in aplicatie care explica:
  - use‑case-ul ales (cine e utilizatorul si ce problema rezolvati);
  - ce endpoint‑uri ZebraHack ati folosit (si cum);
  - ce API public (#2) ati folosit si ce aduce in plus;
  - limitari / interpretare responsabila.
- Un `README` in repo-ul vostru care contine **doar** instructiuni de rulare:
  - prerechizite (Node/PNPM/etc. daca e cazul),
  - instalare,
  - comenzi de development,
  - comenzi de build si/sau deploy (daca e relevant).
- UI clar, cu feedback pentru incarcare/erori si o experienta "explorabila".

---

## Use‑case propus (puteti pastra sau adapta): **Investigator Toolkit**

Construiti un "toolkit" pentru explorarea transporturilor, cu 3 pasi:

1. **Alege o intrebare** (ex.: "Ce companii sunt cele mai active intr-o zona?" / "Ce specii domina intr-o perioada?" / "Ce relatii repetate exista intre companii?")  
2. **Alege o zona si/sau un interval**  
3. **Primeste o explicatie vizuala + un rezumat** (ce se vede, de ce conteaza, ce merita urmarit)

Cheia este sa ghidati utilizatorul din "date brute" spre "intelegere".

---

## Cerinte functionale

### 1. Pagina de introducere (statica)
- Explica pe scurt tema (transporturi de lemn), sursele de date si de ce ati ales acest use‑case.
- Prezinta pasii pe care utilizatorul ii va urma in aplicatie.
- Are un call‑to‑action spre aplicatia propriu‑zisa.

### 2. Explorare: harta sau explorator de zona
Alegeti una (sau combinati):

- Harta interactiva (MapLibre/Leaflet/etc.) cu unul dintre:
  - heatmap din `GET /heatmap` (pe bbox + zoom), sau
  - companii/transporturi in `GET /area/companies` / `GET /area/transports`, sau
  - rute pentru o companie din `GET /routes`.

Sau:

- Explorator fara harta (ex.: selectoare de judet/zona prin geocoding, liste, tabele), atâta timp cât exista un concept de "zona" si se foloseste `bbox` sau `center`.

### 3. Un modul de "insights"
Cel putin una dintre:

- Evolutie pe zile/ore/specii (din `GET /insights`)  
- Top operatori intr-o zona (din `GET /heatmap/operators` sau `GET /area/companies`)  
- Relatii intre companii (din `GET /network/company` + `GET /network/edge`)

Important: includeti un mic "rezumat in cuvinte" (2-5 fraze) pe lânga vizualizare: ce se vede si ce ar putea insemna.

### 4. Integrarea API‑ului public (API #2)
Exemple de integrare "cu sens" (alegeti una):

- Reverse geocoding: când utilizatorul selecteaza o zona, afisati judet/localitate aproximativa si folositi asta in titluri/rezumate.  
- Meteo: pentru intervalul ales, afisati precipitatii/temperatura si comparati vizual cu activitatea (fara sa "dovediti cauzalitate", doar observatii).  
- Holidays: marcati zile nelucratoare si observati diferente in volum/avize.

### 5. O pagina "Share / Report"
- Utilizatorul poate salva o selectie (zona+interval+filtre) si obtine un link sau o pagina de rezumat (poate fi doar un URL cu query params).  
- Pagina include: setarile folosite + 2-3 vizualizari + concluzie scurta.

---

## Criterii de evaluare (orientative)

- Claritatea use‑case‑ului si utilitatea pentru un utilizator real
- Calitatea integratiei ZebraHack API (requests corecte, gestionare erori, performanta rezonabila)
- Integrarea relevanta a API‑ului #2 (adauga context, nu doar "decor")
- UX: explorare, feedback, lizibilitate, responsive
- Creativitate: un unghi nou asupra datelor (ex.: detectarea vârfurilor, compararea companiilor, "storytelling")

---

## Idei de extensii (optionale, pentru extra‑puncte)

- "Anomaly hints": identificati zile/ore cu valori neobisnuite si marcati-le (praguri simple, percentiles, moving average).  
- "Compare mode": compara 2 companii sau 2 zone in acelasi interval.  
- "Explain like I’m 5": un mod de prezentare pentru public non‑tehnic (tooltips, glosar).  
- "Data ethics": o sectiune care explica limitarile si riscul de interpretare gresita.

---

## Nota (framework-uri si tooling)

*Puteti folosi orice framework sau librarie front‑end (React / Vue / Svelte / Angular / Astro etc.) si orice toolchain (Vite, Next, SvelteKit etc.), atâta timp cât aplicatia poate fi rulata usor si instructiunile sunt clare in README.*
