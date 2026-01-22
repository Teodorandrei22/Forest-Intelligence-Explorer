
document.addEventListener("DOMContentLoaded", () => {
    console.log("Pagina de acasă încărcată");

    function setStatus(text, tone = "idle") {
        const chip = document.getElementById("status-chip");
        if (!chip) return;
        chip.textContent = text;

        const colors = {
            idle: { bg: "rgba(30, 81, 69, 0.1)", color: "#1e5145" },
            loading: { bg: "rgba(38, 163, 131, 0.15)", color: "#1e5145" },
            success: { bg: "rgba(39, 174, 96, 0.15)", color: "#1e5145" },
            error: { bg: "rgba(215, 78, 62, 0.15)", color: "#d74e3e" }
        };
        const style = colors[tone] || colors.idle;
        chip.style.background = style.bg;
        chip.style.color = style.color;
    }

    function fitMapToBbox(bbox) {
        if (!map || !bbox) return;
        const parts = bbox.split(',').map(Number);
        if (parts.length === 4 && parts.every(p => !isNaN(p))) {
            const [minLon, minLat, maxLon, maxLat] = parts;
            map.fitBounds([[minLat, minLon], [maxLat, maxLon]]);
        }
    }
    function hydrateFromQuery() {
        const params = new URLSearchParams(window.location.search);
        const start = params.get("start");
        const end = params.get("end");
        const bbox = params.get("bbox");
        const question = params.get("question");
        const mode = params.get("mode");

        if (start) document.getElementById("date-start").value = start;
        if (end) document.getElementById("date-end").value = end;
        if (question) document.getElementById("question-select").value = question;
        if (mode) document.getElementById("display-mode").value = mode;

        if (bbox && start && end) {
            showSection("dashboard");
            setTimeout(() => {
                fitMapToBbox(bbox);
                analyzeBtn.click();
            }, 200);
        }
    }
    showSection("home");
    setStatus("Gata", "idle");
    hydrateFromQuery();
});