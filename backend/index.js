
const express = require("express");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();
const port = 3000;

app.set("view engine", "ejs");

// Create PostgreSQL connection pool
const pool = new Pool({
    user: process.env.PSQL_USER,
    host: process.env.PSQL_HOST,
    database: process.env.PSQL_DATABASE,
    password: process.env.PSQL_PASSWORD,
    port: Number(process.env.PSQL_PORT),
    ssl: { rejectUnauthorized: false }
});

// Test database connection
app.get("/", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({
            message: "Successfully connected to PostgreSQL!",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error("Database error:", error);
        res.status(500).send("Database connection failed");
    }
});

// Shut down connection pool
process.on("SIGINT", async () => {
    await pool.end();
    console.log("Application successfully shutdown");
    process.exit(0);
});


app.get("/menu", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM menuitem");
        res.render("menu", { menuitems: result.rows });
    } catch (error) {
        console.error(error);
        res.status(500).send("Failed to load menu");
    }
});

// Start Express server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});