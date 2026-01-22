(function (global) {
    class ZebraHackClient {
        constructor({ baseUrl = "https://zebrahack.iqnox.tech/api", appKey = "tema4-tw" } = {}) {
            this.baseUrl = baseUrl.replace(/\/$/, "");
            this.appKey = appKey;
        }

        async request(path, queryParams = {}) {
            const url = new URL(`${this.baseUrl}${path}`);

            Object.keys(queryParams).forEach(key => {
                if (queryParams[key]) url.searchParams.append(key, queryParams[key]);
            });

            const response = await fetch(url, {
                headers: {
                    "Content-Type": "application/json",
                    "X-App-Key": this.appKey
                }
            });

            if (!response.ok) {
                throw new Error(`API Error ${response.status}: ${await response.text()}`);
            }

            return response.json();
        }

        getTransports(bbox, start, end) {
            return this.request("/area/transports", { bbox, start, end });
        }

        getInsights(start, end) {
            return this.request("/insights", { start, end });
        }

        getHeatmapCells(bbox, zoom = 10) {
            return this.request("/heatmap", { bbox, zoom });
        }

        getCompanies(bbox) {
            return this.request("/area/companies", { bbox });
        }
    }

    global.ZebraHackApi = { createClient: (cfg) => new ZebraHackClient(cfg) };
})(window);