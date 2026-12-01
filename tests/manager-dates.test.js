const assert = require("node:assert/strict");
const test = require("node:test");
const { loadApp } = require("./helpers/app");

function managerApp() {
    const reports = [];
    const pool = {
        async query(sql, values) {
            if (sql.includes("BETWEEN $1::date")) {
                reports.push(Array.from(values));
                if (sql.includes("COUNT(*)")) return { rows: [{ orders: 0, total: 0, average: 0 }] };
            }
            if (sql.includes("AS start")) return { rows: [{ start: "2026-11-24", end: "2026-11-30" }] };
            return { rows: [] };
        }
    };
    return { app: loadApp({ pool }), reports };
}

test("invalid report dates return 400 before report queries", async t => {
    const cases = [
        ["non-leap February 29", { start: "2025-02-29", end: "2025-03-01" }],
        ["non-leap century", { start: "1900-02-29", end: "1900-03-01" }],
        ["February 30", { start: "2024-02-30", end: "2024-03-01" }],
        ["April 31", { start: "2026-04-31", end: "2026-05-01" }],
        ["invalid month", { start: "2026-13-01", end: "2027-01-01" }],
        ["invalid day", { start: "2026-01-00", end: "2026-01-01" }],
        ["year zero", { start: "0000-01-01", end: "2026-01-01" }],
        ["single-element array", { start: ["2026-11-24"], end: "2026-11-30" }],
        ["end array", { start: "2026-11-24", end: ["2026-11-30"] }],
        ["object", { start: {}, end: "2026-11-30" }],
        ["null", { start: null, end: "2026-11-30" }],
        ["number", { start: 20261124, end: "2026-11-30" }],
        ["empty start", { start: "", end: "2026-11-30" }],
        ["empty end", { start: "2026-11-24", end: "" }],
        ["wrong format", { start: "2026-1-01", end: "2026-11-30" }],
        ["invalid end", { start: "2026-02-01", end: "2026-02-30" }],
        ["reversed range", { start: "2026-11-30", end: "2026-11-24" }]
    ];
    for (const [name, query] of cases) {
        await t.test(name, async () => {
            const { app, reports } = managerApp();
            const response = await app.request("GET", "/manager", { query });
            assert.equal(response.statusCode, 400);
            assert.equal(response.body, "Invalid report date range.");
            assert.deepEqual(reports, []);
        });
    }
});

for (const [name, query, start, end] of [
    ["omitted range", {}, "2026-11-24", "2026-11-30"],
    ["omitted start", { end: "2026-11-29" }, "2026-11-24", "2026-11-29"],
    ["omitted end", { start: "2026-11-25" }, "2026-11-25", "2026-11-30"],
    ["leap day", { start: "2024-02-29", end: "2024-02-29" }, "2024-02-29", "2024-02-29"],
    ["leap century", { start: "2000-02-29", end: "2000-03-01" }, "2000-02-29", "2000-03-01"]
]) {
    test(`valid ${name} renders the manager reports`, async () => {
        const { app, reports } = managerApp();
        const response = await app.request("GET", "/manager", { query });
        assert.equal(response.statusCode, 200);
        assert.equal(response.view, "manager");
        assert.equal(response.data.start, start);
        assert.equal(response.data.end, end);
        assert.deepEqual(reports, [[start, end], [start, end], [start, end]]);
    });
}
