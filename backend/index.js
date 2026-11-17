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

const interfaces = [
    { path: "/manager", name: "Manager Dashboard", description: "Menu, inventory, and reports" },
    { path: "/cashier", name: "Cashier Screen", description: "Take and submit orders" },
    { path: "/customer", name: "Customer Kiosk", description: "Browse drinks and place orders" },
    { path: "/kitchen", name: "Kitchen Display", description: "View and complete incoming orders" }
];

const pool = new Pool({
    user: process.env.PSQL_USER,
    host: process.env.PSQL_HOST,
    database: process.env.PSQL_DATABASE,
    password: process.env.PSQL_PASSWORD,
    port: Number(process.env.PSQL_PORT || 5432),
    ssl: { rejectUnauthorized: false }
});

// Read the available menu items from the PostgreSQL database
async function getAvailableMenuItems() {
    const result = await pool.query(`
        SELECT itemId AS id, itemName AS name, price, category
        FROM MenuItem
        WHERE availabilityStatus = TRUE
        ORDER BY category, itemName
    `);
    return result.rows;
}

// Read every menu item for the manager, including unavailable ones
async function getAllMenuItems() {
    const result = await pool.query(`
        SELECT itemId AS id, itemName AS name, price, category, availabilityStatus AS available
        FROM MenuItem
        ORDER BY category, itemName
    `);
    return result.rows;
}

// Read ingredient stock levels and flag anything at or below its reorder amount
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

// Read the most recent orders along with the employee who took each one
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

app.get("/health", (req, res) => {
    res.send("Health page is online.");
});

app.get("/health/db", async (req, res) => {
    try {
        await pool.query("SELECT NOW()");
        res.send("Database connected");
    } catch (error) {
        console.error("Database connection error:", error);
        res.status(500).send("Database connection failed");
    }
});

app.get("/", (req, res) => {
    res.render("portal", { vendorName, interfaces });
});

// Starting pages for the manager, cashier, and kitchen interfaces.
for (const page of interfaces) {
    if (page.path !== "/customer" && page.path !== "/cashier" && page.path !== "/manager") {
        app.get(page.path, (req, res) => {
            res.render("interface", { vendorName, page });
        });
    }
}


app.get("/cashier", async (req, res) => {
    try {
        const menuitems = await getAvailableMenuItems();

        const categories = [...new Set(
            menuitems.map(item => item.category || "Other")
        )];

        res.render("cashier", {
            vendorName,
            menuitems,
            categories
        });
    } catch (error) {
        console.error("Cashier menu error:", error);
        res.status(500).send("Menu is temporarily unavailable.");
    }
});

// Manager dashboard with menu data from PostgreSQL.
app.get("/manager", async (req, res) => {
    try {
        const menuitems = await getAllMenuItems();
        const inventory = await getInventory();
        const orders = await getRecentOrders();
        const salesTotal = orders.reduce((sum, order) => sum + Number(order.total), 0);
        res.render("manager", { vendorName, menuitems, inventory, orders, salesTotal });
    } catch (error) {
        console.error("Manager dashboard error:", error);
        res.status(500).send("Manager dashboard is temporarily unavailable.");
    }
});

// Customer kiosk with live PostgreSQL menu data.
app.get("/customer", async (req, res) => {
    try {
        const menuitems = await getAvailableMenuItems();
        const categories = [...new Set(menuitems.map(item => item.category || "Other"))];
        res.render("customer", { vendorName, menuitems, categories });
    } catch (error) {
        console.error("Customer menu error:", error);
        res.status(500).send("Menu is temporarily unavailable.");
    }
});

// Keep the separate menu route for simple database/menu testing.
app.get("/menu", async (req, res) => {
    try {
        const menuitems = await getAvailableMenuItems();
        res.render("menu", { vendorName, menuitems });
    } catch (error) {
        console.error("Menu error:", error);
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