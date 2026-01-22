# 🌲 Forest Intelligence Explorer
> **Platformă de Monitorizare și Analiză a Transporturilor de Masă Lemnoasă**

![Status](https://img.shields.io/badge/Status-Completed-success)
![Tehnologii](https://img.shields.io/badge/Tech-VanillaJS%20%7C%20Leaflet%20%7C%20ChartJS-blue)
![API](https://img.shields.io/badge/API-ZebraHack%20%2B%20OpenMeteo-orange)

## 📖 Descriere Proiect
**Forest Intelligence Explorer** este o aplicație web de tip *"Investigator Toolkit"* dezvoltată pentru a sprijini jurnalismul civic și transparența în domeniul forestier. Aplicația interoghează datele oficiale SUMAL 2.0 (prin intermediul ZebraHack API) pentru a identifica tipare de exploatare, riscuri de monopol și corelații suspecte cu condițiile meteorologice.

Obiectivul principal nu este doar afișarea datelor brute, ci transformarea lor în **"Intelligence"** (informații acționabile) prin vizualizări avansate (Heatmap) și rapoarte generate automat.

---

## ✨ Funcționalități Cheie

### 1. 🗺️ Vizualizare Avansată (Geo-Spatial)
* **Heatmap Dinamic:** Harta nu afișează doar puncte, ci o hartă termică (gradient de culori) bazată pe densitatea activității în zona selectată.
* **BBox Dinamic:** Utilizatorul poate selecta orice zonă din România prin Zoom/Pan, iar aplicația calculează automat coordonatele (Bounding Box) pentru interogare.
* **Alertă Granițe:** Sistem automat de detecție dacă utilizatorul a ieșit din granițele României.

### 2. 📊 Analiză Statistică (Insights)
Aplicația răspunde la 3 întrebări critice de investigație:
* **Cine taie?** (Top Operatori & Cotă de Piață - detectare risc monopol).
* **Ce se taie?** (Top Specii - detectare presiune ecologică).
* **Când se taie?** (Corelație Transport vs. Meteo - detectare activitate suspectă pe ploaie).

### 3. 📄 Raportare & Partajare (Deep Linking)
* **Raport Automat:** Generează un rezumat textual cu interpretări logice (ex: "Alertă: Activitate intensă pe ploaie").
* **Deep Linking:** URL-ul se actualizează automat cu parametrii analizei (zonă, perioadă, întrebare). Un link copiat poate fi trimis unui coleg pentru a restaura exact aceeași analiză.
* **Export:** Posibilitatea de a descărca raportul în format `.txt`.

---

## 🛠️ Arhitectură și Tehnologii

Proiectul este construit "Vanilla" (fără framework-uri grele precum React/Angular) pentru performanță și simplitate.

| Componentă | Tehnologie / Librărie | Rol |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, JavaScript (ES6+) | Structură, stilizare și logică. |
| **Hărți** | **Leaflet.js** + `leaflet.heat` | Randare hartă interactivă și strat termic. |
| **Grafice** | **Chart.js** | Vizualizare date statistice (Bar, Doughnut, Mixed). |
| **API Principal** | **ZebraHack Data API** | Sursă date SUMAL 2.0 (Transporturi, Heatmap, Insights). |
| **API Secundar** | **Open-Meteo API** | Date istorice meteo (precipitații) pentru corelare. |

---

## 🚀 Ghid de Instalare și Rulare

Deoarece proiectul folosește module ES6 (`import/export`) și face cereri către API-uri externe, **NU** va funcționa dacă deschideți fișierul `index.html` direct din folder (protocolul `file://`).

Aveți nevoie de un server local simplu. Alegeți una dintre metodele de mai jos:

### Metoda 1: VS Code (Recomandat)
1. Instalați extensia **Live Server** din marketplace-ul VS Code.
2. Deschideți folderul proiectului în VS Code.
3. Click dreapta pe `index.html` -> Selectați **"Open with Live Server"**.
4. Browserul se va deschide automat.

### Metoda 2: Python (Linie de comandă)
Dacă aveți Python instalat:
1. Deschideți terminalul în folderul proiectului.
2. Rulați comanda:
   ```bash
   python -m http.server 5500