const assert = require("node:assert/strict");
const test = require("node:test");
const { loadApp } = require("./helpers/app");

const routes = ["/api/orders", "/api/cashier/orders"];
const invalidChoices = [
    "Extra Cheese", "Double Boba", "extra Boba", "Extra boba", "Extra",
    " Extra Boba", "Extra Boba ", "Extra  Boba", "Extra Boba\n",
    "Extra Boba,Light Ice", "Extra Boba, ", ", Extra Boba",
    "Extra Boba, Extra Boba", "Light Boba, Extra Boba", "None Milk, Add Milk"
];

for (const route of routes) {
    test(`${route} rejects invalid customization before connecting`, async t => {
        for (const choice of invalidChoices) {
            await t.test(JSON.stringify(choice), async () => {
                let connections = 0;
                const app = loadApp({ pool: {
                    connect() { connections++; throw new Error("Unexpected database access"); }
                } });
                const response = await app.request("POST", route, {
                    body: { items: [{ id: 1, quantity: 1, choice }] }
                });
                assert.equal(response.statusCode, 400);
                assert.equal(typeof response.body.error, "string");
                assert.equal(connections, 0);
            });
        }
    });
}

function checkoutApp(recipe) {
    const queries = [];
    let releases = 0;
    const client = {
        async query(sql, values) {
            queries.push({ sql, values: values && Array.from(values) });
            if (sql.includes("MAX(orderId)")) return { rows: [{ id: 10 }] };
            if (sql.includes("MAX(orderItemId)")) return { rows: [{ id: 20 }] };
            if (sql.includes("SELECT price FROM MenuItem")) return { rows: [{ price: "5.00" }] };
            if (sql.includes("FROM Employee")) return { rows: [{ id: 7 }] };
            if (sql.includes("AVG(mi.amountRequired)")) {
                return { rows: [{ id: 4, name: values[0], amount: "1.00" }] };
            }
            if (sql.includes("mi.itemId = $1")) return { rows: recipe.map(ingredient => ({ ...ingredient })) };
            return { rows: [], rowCount: 1 };
        },
        release() { releases++; }
    };
    return {
        app: loadApp({ pool: { connect: async () => client } }),
        queries,
        releases: () => releases
    };
}

const fullRecipe = [
    { id: 1, name: "Sugar", amount: "2.00" },
    { id: 2, name: "Ice", amount: "4.00" },
    { id: 3, name: "Milk", amount: "2.00" },
    { id: 4, name: "Tapioca Pearls", amount: "1.00" }
];

for (const route of routes) {
    for (const choice of ["", "Light Sweetness, Extra Ice, Regular Milk, None Boba"]) {
        test(`${route} commits valid choice ${JSON.stringify(choice)}`, async () => {
            const { app, queries, releases } = checkoutApp(fullRecipe);
            const response = await app.request("POST", route, {
                body: { items: [{ id: 1, quantity: 2, choice }] },
                user: { email: "cashier@example.test" }
            });
            assert.equal(response.statusCode, 201);
            assert.deepEqual(response.body, { orderId: 10, totalPrice: "10.83", discountPercent: 0 });
            assert.equal(queries[0].sql, "BEGIN");
            assert.equal(queries.at(-1).sql, "COMMIT");
            assert.equal(releases(), 1);
            const order = queries.find(query => query.sql.includes("INSERT INTO Orders"));
            assert.deepEqual(order.values, [10, "10.83", route.includes("cashier") ? 7 : null,
                route.includes("cashier") ? "Cashier" : "Kiosk"]);
            const item = queries.find(query => query.sql.includes("INSERT INTO OrderItem"));
            assert.deepEqual(item.values, [20, 10, 1, 2, "5.00", choice]);
            const deductions = queries.filter(query => query.sql.includes("UPDATE Ingredient"));
            assert.deepEqual(deductions.map(query => query.values), choice === ""
                ? [["4.00", 1], ["8.00", 2], ["4.00", 3], ["2.00", 4]]
                : [["2.00", 1], ["12.00", 2], ["4.00", 3], ["2.00", 4]]);
        });
    }

    test(`${route} preserves adding an ingredient absent from the recipe`, async () => {
        const { app, queries } = checkoutApp(fullRecipe.filter(ingredient => ingredient.name !== "Tapioca Pearls"));
        const response = await app.request("POST", route, {
            body: { items: [{ id: 1, quantity: 1, choice: "Add Boba" }] },
            user: { email: "cashier@example.test" }
        });
        assert.equal(response.statusCode, 201);
        assert.equal(response.body.totalPrice, "5.41");
        assert.equal(queries.at(-1).sql, "COMMIT");
        assert.ok(queries.some(query => query.sql.includes("AVG(mi.amountRequired)")));
    });

    test(`${route} still rolls back adding an ingredient already in the recipe`, async () => {
        const { app, queries, releases } = checkoutApp(fullRecipe);
        const response = await app.request("POST", route, {
            body: { items: [{ id: 1, quantity: 1, choice: "Add Boba" }] },
            user: { email: "cashier@example.test" }
        });
        assert.equal(response.statusCode, 400);
        assert.equal(queries.at(-1).sql, "ROLLBACK");
        assert.equal(releases(), 1);
        assert.ok(!queries.some(query => query.sql === "COMMIT"));
    });
}
