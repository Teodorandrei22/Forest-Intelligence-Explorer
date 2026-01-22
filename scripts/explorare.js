document.addEventListener("DOMContentLoaded", () => {
    const api = ZebraHackApi.createClient();
    const map = L.map('map').setView([45.94, 24.96], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

    let heatLayer = null;
    let myChart = null;
    let analysisLayer = null;

    const CHART_COLORS = ['#2c7a7b', '#2b6cb0', '#d69e2e', '#e53e3e', '#805ad5'];
    const RO_BOUNDS = { minLat: 43.6, maxLat: 48.3, minLon: 20.2, maxLon: 29.7 };

    const ui = {
        btn: document.getElementById("analyze-btn"),
        status: document.getElementById("status-chip"),
        question: document.getElementById("question-select"),
        start: document.getElementById("date-start"),
        end: document.getElementById("date-end"),
        chartCanvas: document.getElementById("correlationChart"),
        list: document.getElementById("operators-list"),
        anomalies: document.getElementById("anomalies-list"),
        summary: document.getElementById("stats-summary"),
        report: document.getElementById("report-text"),
        shareLink: document.getElementById("share-link"),
        shareBtn: document.getElementById("share-btn"),
        downloadBtn: document.getElementById("download-btn"),
        feedback: document.getElementById("map-feedback"),
        locationInfo: document.getElementById("location-info")
    };

    let isAutoRun = false;

    const legend = L.control({ position: 'bottomright' });
    legend.onAdd = () => {
        const div = L.DomUtil.create('div', 'map-legend');
        div.innerHTML = `
            <span class="legend-title">Densitate Activitate</span>
            <div class="legend-bar" style="background: linear-gradient(to right, cyan, lime, yellow, orange, red);"></div>
            <div class="legend-labels"><span>Scăzută</span><span>Intensă</span></div>`;
        return div;
    };
    legend.addTo(map);

    map.on('move', () => {
        const c = map.getCenter();
        const inRo = c.lat >= RO_BOUNDS.minLat && c.lat <= RO_BOUNDS.maxLat &&
                     c.lng >= RO_BOUNDS.minLon && c.lng <= RO_BOUNDS.maxLon;

        ui.locationInfo.innerHTML = inRo
            ? `<span style="color:#276749; font-weight:bold;">✅ În România</span>`
            : `<span style="color:#e53e3e; font-weight:bold;">⚠️ În afara României</span>`;
        ui.locationInfo.dataset.inRo = inRo;
    });

    ui.btn.addEventListener("click", async () => {
        if (!isAutoRun && ui.locationInfo.dataset.inRo === "false") {
            if(!confirm("Centrul hărții este în afara României. Continui?")) return;
        }

        toggleLoading(true);

        const center = map.getCenter();
        const delta = 0.08;
        const bbox = `${center.lng - delta},${center.lat - delta},${center.lng + delta},${center.lat + delta}`;

        if (analysisLayer) map.removeLayer(analysisLayer);
        analysisLayer = L.rectangle(
            [[center.lat - delta, center.lng - delta], [center.lat + delta, center.lng + delta]],
            { color: "#3182ce", weight: 2, fillOpacity: 0.1 }
        ).addTo(map);

        updateShareUrl();

        try {
            const [heatmapData, transportData, insightsData, weatherData] = await Promise.all([
                api.getHeatmapCells(bbox, 10),
                api.getTransports(bbox, ui.start.value, ui.end.value),
                api.getInsights(ui.start.value, ui.end.value),
                fetchWeather(center, ui.start.value, ui.end.value)
            ]);

            drawHeatmap(heatmapData);

            const transports = transportData.transports || [];

            if (transports.length === 0) {
                handleNoData();
            } else {
                const companies = getCompanyCounts(transports);
                const question = ui.question.value;

                if (myChart) myChart.destroy();
                ui.list.innerHTML = '';
                ui.anomalies.innerHTML = '';

                let reportData = {};

                if (question === 'operators-weather') {
                    reportData = handleOperators(companies, transports.length);
                } else if (question === 'species-weather') {
                    reportData = handleSpecies(insightsData.species);
                } else {
                    reportData = handleWeather(transports, weatherData);
                }

                ui.feedback.innerHTML = `✅ <strong>Succes!</strong> Analiză pe ${transports.length} transporturi.`;
                generateReportText(question, ui.start.value, ui.end.value, transports.length, reportData);
            }

        } catch (err) {
            console.error(err);
            ui.feedback.innerHTML = `❌ <strong>Eroare:</strong> ${err.message}`;
            alert("Eroare API: " + err.message);
        } finally {
            toggleLoading(false);
            isAutoRun = false;
        }
    });

    function handleNoData() {
        if (myChart) myChart.destroy();
        ui.list.innerHTML = '<p class="muted">Nu există date.</p>';
        ui.anomalies.innerHTML = '';
        ui.feedback.innerHTML = `⚠️ <strong>Zero Rezultate:</strong> Nu au fost găsite transporturi în această zonă.`;

        const msg = "În intervalul și zona selectate nu au fost identificate transporturi. Încercați să măriți zona sau să selectați o altă perioadă calendaristică.";

        ui.summary.innerHTML = msg;
        ui.report.innerText = `
RAPORT INVESTIGAȚIE - FĂRĂ REZULTATE
Data Generării: ${new Date().toLocaleString("ro-RO")}
==================================================

PARAMETRI ANALIZĂ:
- Perioada: ${ui.start.value} -> ${ui.end.value}
- Total Transporturi Identificate: 0

CONCLUZII:
${msg}

==================================================
`;
    }
    function drawHeatmap(geoJson) {
        if (heatLayer) map.removeLayer(heatLayer);
        const points = (geoJson.features || []).map(f => {
            const [lon, lat] = f.geometry.coordinates;
            const weight = f.properties.weight || 0.5;
            return [lat, lon, weight];
        });

        if (points.length) {
            heatLayer = L.heatLayer(points, {
                radius: 35, blur: 20, maxZoom: 10, minOpacity: 0.5,
                gradient: { 0.2: '#00ffff', 0.4: '#00ff00', 0.6: '#ffff00', 0.8: '#ff8800', 1.0: '#ff0000' }
            }).addTo(map);
        }
    }
    function getCompanyCounts(transports) {
        const counts = {};
        transports.forEach(t => {
            const name = t.emitent || t.company_name || "Nespecificat";
            counts[name] = (counts[name] || 0) + 1;
        });
        return Object.entries(counts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);
    }
    function handleOperators(companies, total) {
        const top5 = companies.slice(0, 5);
        createChart('bar', top5.map(c => c.name), top5.map(c => c.count), "Nr. Transporturi");
        renderList(top5, 'name', 'count');

        const leader = top5[0];
        const leaderShare = leader ? (leader.count / total) : 0;

        let textHTML = `<strong>Analiză Piață:</strong> <br>`;
        let textReport = "";
        let recommendation = "";

        if (leaderShare > 0.5) {
            const msg = `Datele indică o concentrare masivă a activității. Firma ${leader.name} domină piața locală, gestionând ${(leaderShare*100).toFixed(0)}% din volumul total de lemn transportat. Această situație de cvasi-monopol sugerează că un singur actor economic controlează resursele din zonă.`;
            textHTML += msg.replace(leader.name, `<em>${leader.name}</em>`);
            textReport = msg;
            addAnomaly("Risc Monopol", "danger", `${leader.name} domină zona excesiv.`);
            recommendation = "Verificare risc de monopol și controlul prețurilor.";
        } else {
            const msg = `Se observă o competiție sănătoasă în bazinul forestier selectat. Volumul este distribuit echilibrat între mai mulți operatori economici, fără ca vreunul să dețină o cotă majoritară critică.`;
            textHTML += msg;
            textReport = msg;
            addAnomaly("Piață Echilibrată", "success", "Nu există un operator dominant.");
            recommendation = "Monitorizare standard (piață echilibrată).";
        }
        ui.summary.innerHTML = textHTML;
        return { type: 'operators-weather', textReport, recommendation, leader, leaderShare };
    }

    function handleSpecies(speciesList) {
        const sorted = speciesList.sort((a, b) => b.transports - a.transports).slice(0, 5);
        const total = speciesList.reduce((acc, curr) => acc + curr.transports, 0);
        const top = sorted[0];
        const share = top ? (top.transports / total) : 0;

        createChart('doughnut', sorted.map(s => s.name), sorted.map(s => s.transports));
        renderList(sorted, 'name', 'transports');

        let textHTML = `<strong>Analiză Resurse:</strong> <br>`;
        let textReport = "";
        let recommendation = "";

        if (share > 0.7) {
            const msg = `Există o presiune ecologică majoră pe o singură specie. ${top.name} reprezintă ${(share*100).toFixed(0)}% din tăieri, ceea ce indică o exploatare țintită. Acest tipar poate semnala tăieri rase sau o zonă cu monocultură.`;
            textHTML += msg.replace(top.name, `<em>${top.name}</em>`);
            textReport = msg;
            addAnomaly("Biodiversitate", "danger", `Presiune extremă pe ${top.name}.`);
            recommendation = "Verificați corespondența cu amenajamentul silvic.";
        } else {
            const msg = `Analiza indică o exploatare mixtă și diversificată. Tăierile sunt distribuite între mai multe specii, fără a epuiza o singură resursă specifică.`;
            textHTML += msg;
            textReport = msg;
            addAnomaly("Normal", "success", "Mix echilibrat de specii.");
            recommendation = "Activitate conformă.";
        }

        ui.summary.innerHTML = textHTML;
        return { type: 'species-weather', textReport, recommendation, top, share };
    }

    function handleWeather(transports, weather) {
        const daily = {};
        let wetDays = 0, dryDays = 0;

        weather.time.forEach((date, i) => {
            daily[date] = { count: 0, rain: weather.precipitation_sum[i] };
            if (daily[date].rain > 5) wetDays++; else dryDays++;
        });

        transports.forEach(t => {
            const date = t.first_position?.split('T')[0];
            if (daily[date]) daily[date].count++;
        });

        let wetSum = 0, drySum = 0;
        Object.entries(daily).forEach(([date, d]) => {
            if (d.rain > 5) wetSum += d.count; else drySum += d.count;
            if (d.rain > 10 && d.count > 5) {
                addAnomaly(date, "danger", `Activitate intensă (${d.count} curse) pe ploaie (${d.rain}mm).`);
            }
        });

        const dates = Object.keys(daily);
        createMixedChart(dates, dates.map(d => daily[d].count), dates.map(d => daily[d].rain));

        const avgWet = wetDays ? (wetSum / wetDays).toFixed(1) : 0;
        const avgDry = dryDays ? (drySum / dryDays).toFixed(1) : 0;

        let textHTML = `<strong>Corelație Meteo:</strong> <br>`;
        let textReport = "";
        let recommendation = "";

        if (parseFloat(avgWet) > parseFloat(avgDry)) {
            const msg = `ALARMANT! Datele arată o anomalie de comportament logistic. Media transporturilor în zilele ploioase (${avgWet}) este mai mare decât în zilele cu vreme bună (${avgDry}). Această intensificare a activității pe vreme rea poate indica încercarea de a evita controalele sau neglijență față de infrastructură.`;
            textHTML += `<span style="color:#e53e3e">${msg}</span>`;
            textReport = msg;
            recommendation = "Inspecție drumuri forestiere și verificare avize în zilele ploioase.";
        } else {
            const msg = `Comportamentul operatorilor este normal și responsabil. Activitatea de transport scade natural în zilele cu precipitații (Medie: ${avgWet}) comparativ cu zilele uscate (Medie: ${avgDry}).`;
            textHTML += msg;
            textReport = msg;
            recommendation = "Activitate normală (adaptată la condițiile meteo).";
        }

        ui.summary.innerHTML = textHTML;
        return { type: 'weather-correlation', textReport, recommendation, avgWet, avgDry, wetDays, dryDays };
    }

    function generateReportText(q, start, end, total, data) {
        const now = new Date().toLocaleString("ro-RO");
        let specificDetails = "";

        if (data.type === 'operators-weather') {
            specificDetails = `
ANALIZĂ DETALIATĂ OPERATORI:
----------------------------
1. Lider de piață: ${data.leader ? data.leader.name : "N/A"}
   - Volum: ${data.leader ? data.leader.count : 0} transporturi
   - Cotă de piață: ${(data.leaderShare * 100).toFixed(1)}%

INTERPRETARE ANALIZĂ:
${data.textReport}`;
        }
        else if (data.type === 'species-weather') {
            specificDetails = `
ANALIZĂ DETALIATĂ SPECII:
-------------------------
Specia predominantă: ${data.top ? data.top.name : "N/A"}
- Volum: ${data.top ? data.top.transports : 0} avize
- Procent din total: ${(data.share * 100).toFixed(1)}%

INTERPRETARE ANALIZĂ:
${data.textReport}`;
        }
        else {
            specificDetails = `
ANALIZĂ IMPACT METEO:
---------------------
Zile cu ploaie (>5mm): ${data.wetDays} | Zile uscate: ${data.dryDays}

INTENSITATE TRANSPORT (Medie Zilnică):
- Pe ploaie: ${data.avgWet} transporturi/zi
- Pe uscat:  ${data.avgDry} transporturi/zi

INTERPRETARE ANALIZĂ:
${data.textReport}`;
        }

        ui.report.innerText = `
RAPORT INVESTIGAȚIE - FOREST INTELLIGENCE EXPLORER
Data Generării: ${now}
==================================================

PARAMETRI ANALIZĂ:
- Perioada: ${start} -> ${end}
- Total Transporturi Identificate: ${total}

${specificDetails}

CONCLUZII & VERDICT:
${data.recommendation}

==================================================
Date furnizate de ZebraHack API (SUMAL 2.0).
Document generat automat.
`;
    }

    function createChart(type, labels, data, label = "Date") {
        const ctx = ui.chartCanvas.getContext('2d');
        const config = {
            type: type,
            data: {
                labels,
                datasets: [{ label, data, backgroundColor: CHART_COLORS, borderRadius: 4 }]
            },
            options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false }
        };
        myChart = new Chart(ctx, config);
    }

    function createMixedChart(labels, lineData, barData) {
        const ctx = ui.chartCanvas.getContext('2d');
        myChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [
                    { type: 'line', label: 'Transporturi', data: lineData, borderColor: '#e53e3e', yAxisID: 'y1' },
                    { type: 'bar', label: 'Ploaie (mm)', data: barData, backgroundColor: '#4299e1', yAxisID: 'y' }
                ]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                scales: { y: { position: 'left' }, y1: { position: 'right', grid: { drawOnChartArea: false } } }
            }
        });
    }

    function renderList(items, kName, kVal) {
        ui.list.innerHTML = items.map((item, i) => `
            <div style="display:flex; justify-content:space-between; margin-bottom:5px; border-left:3px solid ${CHART_COLORS[i % 5]}; padding-left:5px;">
                <span>${item[kName] || "N/A"}</span> <strong>${item[kVal]}</strong>
            </div>
        `).join('');
    }

    function addAnomaly(title, type, msg) {
        ui.anomalies.innerHTML += `<div class="anomaly-item ${type}"><div class="anomaly-date">${title}</div><p class="anomaly-desc">${msg}</p></div>`;
    }

    function toggleLoading(isLoading) {
        ui.btn.textContent = isLoading ? "Se descarcă..." : "Analizează Zona";
        ui.btn.disabled = isLoading;
        ui.status.textContent = isLoading ? "Loading..." : "Gata";
    }

    async function fetchWeather(center, start, end) {
        try {
            const res = await fetch(`https://archive-api.open-meteo.com/v1/archive?latitude=${center.lat}&longitude=${center.lng}&start_date=${start}&end_date=${end}&daily=precipitation_sum&timezone=auto`);
            const json = await res.json();
            return json.daily || { time: [], precipitation_sum: [] };
        } catch { return { time: [], precipitation_sum: [] }; }
    }

    function updateShareUrl() {
        const url = new URL(window.location);
        const b = map.getBounds();
        url.searchParams.set("bbox", `${b.getWest().toFixed(4)},${b.getSouth().toFixed(4)},${b.getEast().toFixed(4)},${b.getNorth().toFixed(4)}`);
        url.searchParams.set("q", ui.question.value);
        url.searchParams.set("start", ui.start.value);
        url.searchParams.set("end", ui.end.value);
        ui.shareLink.value = url.toString();
    }

    ui.shareBtn.addEventListener("click", () => {
        if (!ui.shareLink.value) return alert("Generează o analiză întâi!");
        navigator.clipboard.writeText(ui.shareLink.value).then(() => alert("Link copiat!"));
    });

    ui.downloadBtn.addEventListener("click", () => {
        const content = ui.report.innerText;
        if (!content || content.includes("Raportul va apărea")) return alert("Generează întâi!");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
        a.download = `Raport_${ui.start.value}.txt`;
        a.click();
    });

    (function hydrate() {
        const p = new URLSearchParams(window.location.search);
        if (p.get('q')) ui.question.value = p.get('q');
        if (p.get('start')) ui.start.value = p.get('start');
        if (p.get('end')) ui.end.value = p.get('end');

        if (p.get('bbox')) {
            const [w, s, e, n] = p.get('bbox').split(',').map(Number);
            if (!isNaN(w)) {
                map.fitBounds([[s, w], [n, e]]);
                isAutoRun = true;
                setTimeout(() => ui.btn.click(), 800);
            }
        }
    })();
});