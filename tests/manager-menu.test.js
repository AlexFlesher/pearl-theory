const assert = require("node:assert/strict");
const test = require("node:test");
const { loadApp } = require("./helpers/app");

function menuItem(overrides = {}) {
    return {
        id: null, name: " Milk Tea ", category: " Tea ", price: 5,
        available: true, ingredients: [{ id: 1, amount: 2 }], ...overrides
    };
}

test("malformed menu requests return 400 before connecting to the database", async t => {
    const cases = [
        ["missing body", undefined], ["null body", null],
        ...[undefined, 0, -1, 1.5, "1", {}, []].map(id => [`invalid item ID ${JSON.stringify(id)}`, menuItem({ id })]),
        ...[null, undefined, "ingredient", 2, [], {}].map(ingredient =>
            [`invalid ingredient ${JSON.stringify(ingredient)}`, menuItem({ ingredients: [ingredient] })]),
        ["duplicate ingredient IDs", menuItem({ ingredients: [{ id: 1, amount: 1 }, { id: 1, amount: 2 }] })],
        ["empty ingredients", menuItem({ ingredients: [] })],
        ["noninteger ingredient ID", menuItem({ ingredients: [{ id: 1.5, amount: 1 }] })],
        ["zero amount", menuItem({ ingredients: [{ id: 1, amount: 0 }] })],
        ["empty name", menuItem({ name: " " })],
        ["empty category", menuItem({ category: " " })],
        ["nonpositive price", menuItem({ price: 0 })],
        ["nonboolean availability", menuItem({ available: "true" })]
    ];

    for (const [name, body] of cases) {
        await t.test(name, async () => {
            let connections = 0;
            const app = loadApp({ pool: { connect() { connections++; throw new Error("Unexpected database access"); } } });
            const response = await app.request("POST", "/api/manager/menu", { body });
            assert.equal(response.statusCode, 400);
            assert.equal(typeof response.body.error, "string");
            assert.equal(connections, 0);
        });
    }
});

for (const id of [null, 7]) {
    test(id === null ? "valid menu creation commits its recipe" : "valid menu edit replaces its recipe", async () => {
        const queries = [];
        let releases = 0;
        const client = {
            async query(sql, values) {
                queries.push({ sql, values: values && Array.from(values) });
                if (sql.includes("MAX(itemId)")) return { rows: [{ id: 8 }] };
                return { rows: [], rowCount: 1 };
            },
            release() { releases++; }
        };
        const app = loadApp({ pool: { connect: async () => client } });
        const response = await app.request("POST", "/api/manager/menu", {
            body: menuItem({ id, ingredients: [{ id: 1, amount: 2 }, { id: 2, amount: 0.5 }] })
        });
        assert.equal(response.statusCode, 200);
        assert.deepEqual(response.body, { success: true });
        assert.equal(queries[0].sql, "BEGIN");
        assert.equal(queries.at(-1).sql, "COMMIT");
        assert.equal(releases, 1);
        const write = queries.find(query => /INSERT INTO MenuItem \(|UPDATE MenuItem\s/.test(query.sql));
        assert.deepEqual(write.values, [id === null ? 8 : id, "Milk Tea", "Tea", 5, true]);
        const recipes = queries.filter(query => query.sql.includes("INSERT INTO MenuItemIngredient"));
        assert.deepEqual(recipes.map(query => query.values), [[id === null ? 8 : id, 1, 2], [id === null ? 8 : id, 2, 0.5]]);
        assert.equal(queries.some(query => query.sql.includes("DELETE FROM MenuItemIngredient")), id !== null);
    });
}
