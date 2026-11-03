const path = require("path");
const express = require("express");
const { Pool } = require("pg");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Connect to the PostgreSQL database.
const pool = new Pool({
    user: process.env.PSQL_USER,
    host: process.env.PSQL_HOST,
    database: process.env.PSQL_DATABASE,
    password: process.env.PSQL_PASSWORD,
    port: Number(process.env.PSQL_PORT || 5432),
    ssl: { rejectUnauthorized: false }
});

// Health endpoint
app.get("/health", (req, res) => {
    res.send("Health page is online.");
});

// Temporary homepage
app.get("/", (req, res) => {
    res.send("BubbleTea POS is online.");
});

// Check PostgreSQL connection status
app.get("/health/db", async (req, res) => {
    try {
        await pool.query("SELECT NOW()");
        res.send("Database connected");
    } catch (error) {
        console.error("Database connection error:", error);
        res.status(500).send("Database connection failed");
    }
});

// Display menu items from the database.
app.get("/menu", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM MenuItem");
        res.render("menu", { menuitems: result.rows });
    } catch (error) {
        console.error("Menu error:", error);
        res.status(500).send("Failed to load menu");
    }
});

// Close the database when the application stops.
async function shutdown() {
    await pool.end();
    process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});