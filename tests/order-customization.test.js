const assert = require("node:assert/strict");
const test = require("node:test");
const { loadApp } = require("./helpers/app");

const routes = ["/api/orders", "/api/cashier/orders"];

const ingredients = [
    { id: 1, name: "Sugar", amount: "2.00" },
    { id: 2, name: "Ice", amount: "4.00" },
    { id: 3, name: "Milk", amount: "2.00" },
    { id: 4, name: "Lychee Jelly", amount: "2.00" },
    { id: 5, name: "Cups", amount: "1.00" }
];

const recipe = ingredients.filter(ingredient => ingredient.id !== 4);

function checkoutApp(category = "Milk Tea", stock = true) {
    const queries = [];

    const client = {
        async query(sql, values) {
            queries.push({ sql, values });

            if (sql.includes("MAX(orderId)")) return { rows: [{ id: 10 }] };
            if (sql.includes("MAX(orderItemId)")) return { rows: [{ id: 20 }] };
            if (sql.includes("SELECT price, category FROM MenuItem")) return { rows: [{ price: "5.00", category }] };
            if (sql.includes("LEFT JOIN MenuItemIngredient")) return { rows: ingredients };
            if (sql.includes("mi.itemId = $1")) return { rows: recipe.map(ingredient => ({ ...ingredient })) };
            if (sql.includes("FROM Employee")) return { rows: [{ id: 7 }] };
            if (sql.includes("UPDATE Ingredient")) return { rowCount: Number(stock) };

            return { rows: [], rowCount: 1 };
        },
        release() {}
    };

    return {
        app: loadApp({ pool: { connect: async () => client } }),
        queries
    };
}

const customization = {
    size: "Large",
    temperature: "Hot",
    ingredients: {
        1: "Light",
        3: "Extra",
        4: "Less"
    }
};

for (const route of routes) {
    test(`${route} accepts customized drinks`, async () => {
        const { app, queries } = checkoutApp("Seasonal");

        const response = await app.request("POST", route, {
            body: {
                items: [{ id: 1, quantity: 2, customization }]
            },
            user: { email: "cashier@example.test" }
        });

        assert.equal(response.statusCode, 201);
        assert.equal(response.body.totalPrice, "19.49");
        assert.equal(queries.at(-1).sql, "COMMIT");

        const deductions = queries.filter(query =>
            query.sql.includes("UPDATE Ingredient")
        );

        assert.deepEqual(deductions.map(query => Array.from(query.values)), [
            ["1.25", 1],
            ["7.50", 3],
            ["2.00", 5],
            ["2.50", 4]
        ]);
    });

    test(`${route} rejects invalid customization`, async () => {
        const { app, queries } = checkoutApp();

        const response = await app.request("POST", route, {
            body: {
                items: [{
                    id: 1,
                    quantity: 1,
                    customization: {
                        size: "Large",
                        temperature: "Hot",
                        ingredients: { 1: "Double" }
                    }
                }]
            }
        });

        assert.equal(response.statusCode, 400);
        assert.equal(queries.length, 0);
    });

    test(`${route} rejects insufficient inventory`, async () => {
        const { app, queries } = checkoutApp("Milk Tea", false);

        const response = await app.request("POST", route, {
            body: {
                items: [{ id: 1, quantity: 1, customization }]
            },
            user: { email: "cashier@example.test" }
        });

        assert.equal(response.statusCode, 409);
        assert.equal(queries.at(-1).sql, "ROLLBACK");
    });

    test(`${route} preserves regular drink recipes`, async () => {
        const { app, queries } = checkoutApp();

        const response = await app.request("POST", route, {
            body: {
                items: [{
                    id: 1,
                    quantity: 1,
                    customization: {
                        size: "Regular",
                        temperature: "Cold",
                        ingredients: {}
                    }
                }]
            },
            user: { email: "cashier@example.test" }
        });

        assert.equal(response.statusCode, 201);
        assert.equal(response.body.totalPrice, "5.41");

        const deductions = queries.filter(query =>
            query.sql.includes("UPDATE Ingredient")
        );

        assert.deepEqual(deductions.map(query => Array.from(query.values)), [
            ["2.00", 1],
            ["4.00", 2],
            ["2.00", 3],
            ["1.00", 5]
        ]);
    });
}