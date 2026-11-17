const path = require("path");
const express = require("express");
const { Pool } = require("pg");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

const vendorName = "Pearl Theory";
const recentOrderLimit = 10;

const pool = new Pool({
    user: process.env.PSQL_USER,
    host: process.env.PSQL_HOST,
    database: process.env.PSQL_DATABASE,
    password: process.env.PSQL_PASSWORD,
    port: Number(process.env.PSQL_PORT || 5432),
    ssl: { rejectUnauthorized: false }
});

// Get available drinks for the customer kiosk
async function getAvailableMenuItems() {
    const result = await pool.query(`
        SELECT itemId AS id, itemName AS name, price, category
        FROM MenuItem
        WHERE availabilityStatus = TRUE
        ORDER BY category, itemName
    `);
    return result.rows;
}

// Get all drinks for the manager
async function getAllMenuItems() {
    const result = await pool.query(`
        SELECT itemId AS id, itemName AS name, price, category, availabilityStatus AS available
        FROM MenuItem
        ORDER BY category, itemName
    `);
    return result.rows;
}

// Get ingredient inventory
async function getInventory() {
    const result = await pool.query(`
        SELECT ingredientName AS name, quantityAvailable AS quantity,
               reorderAmount AS reorder, unitOfMeasure AS unit,
               quantityAvailable <= reorderAmount AS low
        FROM Ingredient
        ORDER BY ingredientName
    `);
    return result.rows;
}

// Get recent orders
async function getRecentOrders() {
    const result = await pool.query(`
        SELECT o.orderId AS id, o.timestamp AS time, o.orderStatus AS status,
               o.totalPrice AS total, e.employeeName AS employee
        FROM Orders o
        LEFT JOIN Employee e ON e.employeeId = o.processedByEmployee
        ORDER BY o.timestamp DESC
        LIMIT $1
    `, [recentOrderLimit]);
    return result.rows;
}

// Allow Render to verify site health before deploying
app.get("/health", (req, res) => {
    res.status(200).send("OK");
});

// Portal Hub
app.get("/", (req, res) => {
    res.render("portal", { vendorName });
});

// Cashier Screen - Placeholder
app.get("/cashier", (req, res) => {
    res.render("cashier", { vendorName });
});

// Kitchen Display - Placeholder
app.get("/kitchen", (req, res) => {
    res.render("kitchen", { vendorName });
});

// Manager Dashboard
app.get("/manager", async (req, res) => {
    try {
        const menuitems = await getAllMenuItems();
        const inventory = await getInventory();
        const orders = await getRecentOrders();
        const salesTotal = orders.reduce((sum, order) => sum + Number(order.total), 0);

        res.render("manager", {
            vendorName,
            menuitems,
            inventory,
            orders,
            salesTotal
        });
    } catch (error) {
        console.error("Manager dashboard error:", error);
        res.status(500).send("Manager dashboard is temporarily unavailable.");
    }
});

// Customer Kiosk
app.get("/customer", async (req, res) => {
    try {
        const menuitems = await getAvailableMenuItems();
        const categories = [...new Set(
            menuitems.map(item => item.category || "Other")
        )];

        res.render("customer", {
            vendorName,
            menuitems,
            categories
        });
    } catch (error) {
        console.error("Customer menu error:", error);
        res.status(500).send("Menu is temporarily unavailable.");
    }
});

async function shutdown() {
    await pool.end();
    process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});