const path = require("path");
const express = require("express");
const session = require("express-session");
const passport = require("passport");
const { Pool } = require("pg");

const GoogleStrategy = require("passport-google-oauth20").Strategy;
const crypto = require("crypto");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static('public'));
app.use(express.json());


// Configure login sessions
app.set("trust proxy", 1);

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: "auto",
        maxAge: 2 * 60 * 60 * 1000
    }
}));

// Configure Google login
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL
}, function (accessToken, refreshToken, profile, done) {
    let firstName = profile.displayName || "Customer";
    let email = "";
    let photo = "";

    if (profile.name && profile.name.givenName) {
        firstName = profile.name.givenName;
    }

    if (profile.emails && profile.emails.length > 0) {
        email = profile.emails[0].value;
    }

    if (profile.photos && profile.photos.length > 0) {
        photo = profile.photos[0].value;
    }

    done(null, {
        id: profile.id,
        firstName: firstName,
        email: email,
        photo: photo
    });
}));

passport.serializeUser(function (user, done) {
    done(null, user);
});

passport.deserializeUser(function (user, done) {
    done(null, user);
});

app.use(passport.initialize());
app.use(passport.session());

// Make the logged-in user available to every EJS page
app.use(function (req, res, next) {
    res.locals.currentUser = req.user || null;
    res.locals.currentPath = req.path;
    next();
});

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


// Start Google login
app.get("/auth/google", (req, res, next) => {
    const allowedPages = [
        "/",
        "/customer",
        "/cashier",
        "/kitchen",
        "/manager"
    ];

    let destination = "/";

    if (allowedPages.includes(req.query.next)) {
        destination = req.query.next;
    }

    req.session.returnTo = destination;

    passport.authenticate("google", {
        scope: ["profile", "email"],
        state: true
    })(req, res, next);
});

// Return from Google login
app.get("/auth/google/callback", (req, res, next) => {
    res.locals.returnTo = req.session.returnTo || "/";
    next();

}, passport.authenticate("google", {
    failureRedirect: "/"

}), (req, res) => {
    res.redirect(res.locals.returnTo);
});

// Sign out
app.post("/logout", (req, res, next) => {
    req.logout(function (error) {
        if (error) {
            return next(error);
        }

        req.session.destroy(function (error) {
            if (error) {
                return next(error);
            }

            res.clearCookie("connect.sid");
            res.redirect("/");
        });
    });
});

// Require Google login for protected pages
function requireLogin(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }

    if (req.originalUrl.startsWith("/api/")) {
        return res.status(401).json({
            error: "Google login required."
        });
    }

    res.redirect("/auth/google?next=" + encodeURIComponent(req.path));
}

// Protect employee API routes
app.use([
    "/api/manager",
    "/api/cashier",
    "/api/kitchen"
], requireLogin);

// Submit an order from the customer kiosk
app.post("/api/orders", async (req, res) => {
    const items = req.body && req.body.items;

    // Get the discount code, if provided
    let discountCode = "";

    if (req.body && req.body.discountCode !== undefined) {
        if (typeof req.body.discountCode !== "string") {
            return res.status(400).json({ error: "Invalid discount code." });
        }

        discountCode = req.body.discountCode.trim().toUpperCase();

        if (discountCode.length > 50) {
            return res.status(400).json({ error: "Invalid discount code." });
        }
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Your cart is empty." });
    }

    for (const item of items) {
        if (!item || !Number.isInteger(item.id) || item.id <= 0 ||
            !Number.isInteger(item.quantity) || item.quantity <= 0 ||
            typeof item.choice !== "string" || item.choice.length > 255) {
            return res.status(400).json({ error: "Invalid order information." });
        }
    }

    let client;

    try {
        client = await pool.connect();
        await client.query("BEGIN");
        await client.query("LOCK TABLE Orders, OrderItem IN SHARE ROW EXCLUSIVE MODE");

        const orderResult = await client.query(
            "SELECT COALESCE(MAX(orderId), 0) + 1 AS id FROM Orders"
        );

        const itemResult = await client.query(
            "SELECT COALESCE(MAX(orderItemId), 0) + 1 AS id FROM OrderItem"
        );

        const orderId = Number(orderResult.rows[0].id);
        let orderItemId = Number(itemResult.rows[0].id);
        let totalCents = 0;
        const savedItems = [];

        // Verify drinks and calculate the total
        for (const item of items) {
            const result = await client.query(
                "SELECT price FROM MenuItem WHERE itemId = $1 AND availabilityStatus = TRUE",
                [item.id]
            );

            if (result.rows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(400).json({
                    error: "A drink in your cart is no longer available."
                });
            }

            const price = result.rows[0].price;
            totalCents += Math.round(Number(price) * 100) * item.quantity;

            savedItems.push({
                id: item.id,
                quantity: item.quantity,
                choice: item.choice,
                price: price
            });
        }


        // Validate the discount code
        let discountPercent = 0;

        if (discountCode !== "") {
            if (!req.isAuthenticated()) {
                await client.query("ROLLBACK");
                return res.status(401).json({
                    error: "You must be signed in to use a discount."
                });
            }

            const spinResult = await client.query(`
                SELECT discountPercent AS discount
                FROM DailySpin
                WHERE discountCode = $1
                AND googleUserId = $2
                AND spinDate = (NOW() AT TIME ZONE 'America/Chicago')::date
                AND redeemed = FALSE
                FOR UPDATE
            `, [discountCode, req.user.id]);

            if (spinResult.rows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(400).json({
                    error: "This discount code is invalid, expired, or already used."
                });
            }

            discountPercent = Number(spinResult.rows[0].discount);
        }

        // Calculate the discounted total
        const discountCents = Math.round(totalCents * discountPercent / 100);
        const totalPrice = ((totalCents - discountCents) / 100).toFixed(2);


        // Create the order
        await client.query(`
            INSERT INTO Orders (orderId, timestamp, orderStatus, totalPrice, processedByEmployee)
            VALUES ($1, NOW(), 'Completed', $2, NULL)
        `, [orderId, totalPrice]);

        // Save drinks and deduct ingredients
        for (const item of savedItems) {

            const recipe = await client.query(`
                SELECT mi.ingredientId AS id,
                       mi.amountRequired AS amount,
                       i.ingredientName AS name
                FROM MenuItemIngredient mi
                JOIN Ingredient i ON mi.ingredientId = i.ingredientId
                WHERE mi.itemId = $1
            `, [item.id]);

            if (recipe.rows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(400).json({
                    error: "This drink does not have an ingredient recipe."
                });
            }

            // Check and deduct ingredients
            for (const ingredient of recipe.rows) {
                const amount = (Number(ingredient.amount) * item.quantity).toFixed(2);

                const result = await client.query(`
                    UPDATE Ingredient
                    SET quantityAvailable = quantityAvailable - $1
                    WHERE ingredientId = $2
                      AND quantityAvailable >= $1
                `, [amount, ingredient.id]);

                if (result.rowCount === 0) {
                    await client.query("ROLLBACK");
                    return res.status(409).json({
                        error: `Not enough inventory for ${ingredient.name}.`
                    });
                }
            }

            // Save the drink in the order
            await client.query(`
                INSERT INTO OrderItem (orderItemId, orderId, itemId, amountPurchased, price, modifications)
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [
                orderItemId,
                orderId,
                item.id,
                item.quantity,
                item.price,
                item.choice
            ]);

            orderItemId++;
        }

        // Redeem the discount only after the order succeeds
        if (discountCode !== "") {
            await client.query(`
                UPDATE DailySpin
                SET redeemed = TRUE
                WHERE discountCode = $1
            `, [discountCode]);
        }

        await client.query("COMMIT");

        res.status(201).json({
            orderId,
            totalPrice,
            discountPercent
        });

    } catch (error) {
        if (client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Rollback error:", rollbackError);
            }
        }

        console.error("Order submission error:", error);
        res.status(500).json({ error: "Could not place your order." });

    } finally {
        if (client) {
            client.release();
        }
    }
});


// Check if the customer has already spun today
app.get("/api/spin/status", async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            error: "Sign in with Google to play."
        });
    }

    try {
        const result = await pool.query(`
            SELECT discountPercent AS discount,
                   discountCode AS code, redeemed
            FROM DailySpin
            WHERE googleUserId = $1
              AND spinDate = (NOW() AT TIME ZONE 'America/Chicago')::date
        `, [req.user.id]);

        if (result.rows.length === 0) {
            return res.json({ canSpin: true });
        }

        res.json({
            canSpin: false,
            discount: result.rows[0].discount,
            code: result.rows[0].code,
            redeemed: result.rows[0].redeemed
        });

    } catch (error) {
        console.error("Spin status error:", error);
        res.status(500).json({ error: "Could not check spin status." });
    }
});

// Spin the wheel and generate a discount
app.post("/api/spin", async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({
            error: "Sign in with Google to play."
        });
    }

    try {
        // Generate a random number from 0 to 99
        const roll = crypto.randomInt(100);
        let discount = 5;

        if (roll >= 99) {
            discount = 50;
        } else if (roll >= 90) {
            discount = 20;
        } else if (roll >= 75) {
            discount = 15;
        } else if (roll >= 50) {
            discount = 10;
        }

        // Generate a unique discount code
        const code = "BOBA-" + crypto.randomBytes(6).toString("hex").toUpperCase();

        // Save the spin to the database
        const result = await pool.query(`
            INSERT INTO DailySpin (googleUserId, spinDate, discountPercent, discountCode)
            VALUES ($1, (NOW() AT TIME ZONE 'America/Chicago')::date, $2, $3)
            ON CONFLICT (googleUserId, spinDate) DO NOTHING
            RETURNING discountPercent AS discount, discountCode AS code
        `, [req.user.id, discount, code]);

        if (result.rows.length === 0) {
            return res.status(409).json({
                error: "You have already spun today."
            });
        }

        res.json({
            discount: result.rows[0].discount,
            code: result.rows[0].code
        });

    } catch (error) {
        console.error("Daily spin error:", error);
        res.status(500).json({ error: "Could not spin the wheel." });
    }
});

// Portal Hub
app.get("/", (req, res) => {
    res.render("portal", { vendorName });
});

// Cashier Screen - Placeholder
app.get("/cashier", requireLogin, (req, res) => {
    res.render("cashier", { vendorName });
});

// Kitchen Display - Placeholder
app.get("/kitchen", requireLogin, (req, res) => {
    res.render("kitchen", { vendorName });
});

// Manager Dashboard
app.get("/manager", requireLogin, async (req, res) => {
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