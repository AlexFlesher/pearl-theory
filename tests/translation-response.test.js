const assert = require("node:assert/strict");
const test = require("node:test");
const { loadApp } = require("./helpers/app");

const body = { texts: ["Tea", "Milk"], language: "ES" };
const unavailable = { error: "Translation is temporarily unavailable." };

test("malformed translation responses return the existing error", async t => {
    const cases = [
        ["null payload", null],
        ["missing translations", {}],
        ["null translations", { translations: null }],
        ["nonarray translations", { translations: {} }],
        ["empty translations", { translations: [] }],
        ["missing result", { translations: [{ text: "Te" }] }],
        ["extra result", { translations: [{ text: "Te" }, { text: "Leche" }, { text: "Extra" }] }],
        ["null entry", { translations: [null, { text: "Leche" }] }],
        ["missing text", { translations: [{}, { text: "Leche" }] }],
        ["numeric text", { translations: [{ text: 42 }, { text: "Leche" }] }],
        ["null text", { translations: [{ text: null }, { text: "Leche" }] }]
    ];

    for (const [name, payload] of cases) {
        await t.test(name, async () => {
            const app = loadApp({ fetch: async () => ({ ok: true, json: async () => payload }) });
            const response = await app.request("POST", "/api/translate", { body });
            assert.equal(response.statusCode, 500);
            assert.deepEqual(response.body, unavailable);
        });
    }
});

test("valid translations preserve input order and request language", async () => {
    const calls = [];
    const app = loadApp({ fetch: async (url, options) => {
        calls.push({ url, body: JSON.parse(options.body) });
        return { ok: true, json: async () => ({ translations: [{ text: "Te" }, { text: "Leche" }] }) };
    } });
    const response = await app.request("POST", "/api/translate", { body });
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body, ["Te", "Leche"]);
    assert.deepEqual(calls, [{
        url: "https://api-free.deepl.com/v2/translate",
        body: { text: body.texts, source_lang: "EN", target_lang: "ES" }
    }]);
});

test("empty string translations remain valid strings", async () => {
    const app = loadApp({ fetch: async () => ({ ok: true, json: async () => ({ translations: [{ text: "" }] }) }) });
    const response = await app.request("POST", "/api/translate", { body: { texts: [""], language: "FR" } });
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body, [""]);
});

test("translation service errors return the existing fallback", async t => {
    for (const [name, fetch] of [
        ["HTTP error", async () => ({ ok: false, status: 503 })],
        ["network rejection", async () => { throw new Error("offline"); }],
        ["invalid JSON", async () => ({ ok: true, json: async () => { throw new SyntaxError("invalid JSON"); } })]
    ]) {
        await t.test(name, async () => {
            const response = await loadApp({ fetch }).request("POST", "/api/translate", { body });
            assert.equal(response.statusCode, 500);
            assert.deepEqual(response.body, unavailable);
        });
    }
});

test("invalid translation requests never call the service", async () => {
    let calls = 0;
    const app = loadApp({ fetch: async () => { calls++; throw new Error("Unexpected fetch"); } });
    const response = await app.request("POST", "/api/translate", { body: { texts: [42], language: "ES" } });
    assert.equal(response.statusCode, 400);
    assert.deepEqual(response.body, { error: "Invalid translation request." });
    assert.equal(calls, 0);
});
