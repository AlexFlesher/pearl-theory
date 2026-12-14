const path = require("path");
const crypto = require("crypto");
const express = require("express");
const session = require("express-session");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const { Pool } = require("pg");

const {
    kioskLevels,
    isSeasonal,
    kioskBasePrice,
    isKioskIngredient,
    kioskDefaultLevel,
    kioskDetails,
    isWater
} = require("./public/js/customization");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
const port = process.env.PORT || 3000;
const vendorName = "Pearl Theory";
const recentOrderLimit = 10;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static("public", {
    setHeaders: function (res, filePath) {
        if (filePath.endsWith(".js") || filePath.endsWith(".css")) {
            res.setHeader("Cache-Control", "no-store");
        }
    }
}));

app.use("/assets", express.static(path.join(__dirname, "../assets")));
app.use(express.json());

const pool = new Pool({
    user: process.env.PSQL_USER,
    host: process.env.PSQL_HOST,
    database: process.env.PSQL_DATABASE,
    password: process.env.PSQL_PASSWORD,
    port: Number(process.env.PSQL_PORT || 5432),
    ssl: { rejectUnauthorized: false }
});

/* Google login and sessions */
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

    let emailVerified = false;

    if (profile._json) {
        emailVerified = profile._json.email_verified === true ||
            profile._json.verified_email === true;
    }

    const fullName = profile.displayName || firstName;
    done(null, { id: profile.id, firstName, fullName, email, photo, emailVerified });
}));

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

app.use(passport.initialize());
app.use(passport.session());

app.use(function (req, res, next) {
    res.locals.currentUser = req.user || null;
    res.locals.currentPath = req.path;
    next();
});

function requireLogin(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }

    if (req.originalUrl.startsWith("/api/")) {
        return res.status(401).json({ error: "Google login required." });
    }

    res.redirect("/auth/google?next=" + encodeURIComponent(req.path));
}

async function requireEmployee(req, res, next) {
    if (!req.isAuthenticated()) {
        return requireLogin(req, res, next);
    }

    try {
        if (req.user.emailVerified === true && req.user.email) {
            const result = await pool.query(`
                SELECT employeeId
                FROM Employee
                WHERE LOWER(email) = LOWER($1)
            `, [req.user.email]);

            if (result.rows.length > 0) {
                return next();
            }
        }
    } catch (error) {
        console.error("Employee authorization error:", error);
        return res.status(503).send("Unable to verify employee access.");
    }

    if (req.originalUrl.startsWith("/api/")) {
        return res.status(403).json({ error: "Access denied." });
    }

    return res.status(403).send("You are not authorized to access this interface.");
}

app.get("/auth/google", (req, res, next) => {
    const allowedPages = ["/", "/customer", "/cashier", "/kitchen", "/manager"];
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

app.get("/auth/google/callback", (req, res, next) => {
    res.locals.returnTo = req.session.returnTo || "/";
    next();
}, passport.authenticate("google", {
    failureRedirect: "/"
}), (req, res) => {
    res.redirect(res.locals.returnTo);
});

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

app.use(["/api/manager", "/api/cashier", "/api/kitchen"], requireEmployee);

/* Render health check */
app.get("/health", (req, res) => res.status(200).send("OK"));

/* Portal Hub */
app.get("/", (req, res) => {
    res.set("Cache-Control", "no-store");
    res.render("portal", { vendorName });
});

/* Shared ordering menu */
async function getAvailableMenuItems() {
    const result = await pool.query(`
        SELECT itemId AS id, itemName AS name, price, category
        FROM MenuItem
        WHERE availabilityStatus = TRUE
        ORDER BY CASE WHEN LOWER(category) = 'other' THEN 1 ELSE 0 END,
         category, itemName
    `);

    for (const item of result.rows) {
        if (isSeasonal(item.category)) {
            item.category = "Seasonal";
        }

        item.price = kioskBasePrice(item.price, item.category);
    }

    return result.rows;
}

async function getKioskIngredients(db) {
    const result = await db.query(`
        SELECT i.ingredientId AS id,
               i.ingredientName AS name,
               AVG(mi.amountRequired) AS amount
        FROM Ingredient i
        LEFT JOIN MenuItemIngredient mi
            ON mi.ingredientId = i.ingredientId
            AND mi.amountRequired > 0
        GROUP BY i.ingredientId, i.ingredientName
        ORDER BY i.ingredientName
    `);

    return result.rows.filter(ingredient => isKioskIngredient(ingredient.name));
}

function ingredientGroup(name) {
    const lower = name.toLowerCase();

    if (lower.includes("jelly")) {
        return "Jelly Toppings";
    }

    if (["tapioca pearls", "mini pearls", "pudding", "aloe vera", "ice cream"].includes(lower)) {
        return "Other Toppings";
    }

    if (lower.includes("syrup")) {
        return "Syrups";
    }

    if (lower.includes("powder")) {
        return "Powders";
    }

    if (lower.includes("tea") || lower === "coffee") {
        return "Tea and Coffee";
    }

    if (["sugar", "honey", "milk", "ice"].includes(lower)) {
        return "Sugar, Milk and Ice";
    }

    return "Other Ingredients";
}

async function getOrderingMenu() {
    const menuitems = await getAvailableMenuItems();

    const recipes = await pool.query(`
        SELECT itemId AS id, ingredientId AS ingredientid
        FROM MenuItemIngredient
        WHERE amountRequired > 0
    `);

    for (const item of menuitems) {
        item.recipeIds = [];

        for (const ingredient of recipes.rows) {
            if (Number(ingredient.id) === Number(item.id)) {
                item.recipeIds.push(Number(ingredient.ingredientid));
            }
        }
    }

    return menuitems;
}

async function renderOrderingMenu(res, view, label) {
    try {
        const menuitems = await getOrderingMenu();
        const categories = [...new Set(menuitems.map(item => item.category || "Other"))];

        if (!categories.includes("Seasonal")) {
            categories.push("Seasonal");
        }

        if (categories.includes("Other")) {
            categories.splice(categories.indexOf("Other"), 1);
            categories.push("Other");
        }

        const ingredients = await getKioskIngredients(pool);
        const groups = {};

        for (const ingredient of ingredients) {
            const group = ingredientGroup(ingredient.name);

            if (!groups[group]) {
                groups[group] = [];
            }

            groups[group].push(ingredient);
        }

        res.render(view, { vendorName, menuitems, categories, groups });
    } catch (error) {
        console.error(label + " menu error:", error);
        res.status(500).send("Menu is temporarily unavailable.");
    }
}

app.get("/customer", (req, res) => renderOrderingMenu(res, "customer", "Customer"));

/* Machine Translation */
app.post("/api/translate", async (req, res) => {
    const { texts, language } = req.body;
    const languages = [
        "ES", "FR", "ZH-HANS",
        "DE", "JA", "KO", "IT", "PT-BR", "RU"
    ];

    if (!Array.isArray(texts) || texts.length === 0 || texts.length > 50 ||
        !languages.includes(language) ||
        texts.some(text => typeof text !== "string" || text.length > 1000)) {
        return res.status(400).json({ error: "Invalid translation request." });
    }

    try {
        const response = await fetch("https://api-free.deepl.com/v2/translate", {
            method: "POST",
            headers: {
                "Authorization": "DeepL-Auth-Key " + process.env.DEEPL_API_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: texts,
                source_lang: "EN",
                target_lang: language
            })
        });

        if (!response.ok) {
            throw new Error("DeepL request failed: " + response.status);
        }

        const data = await response.json();
        if (!data || !Array.isArray(data.translations) || data.translations.length !== texts.length ||
            data.translations.some(translation => !translation || typeof translation.text !== "string")) {
            throw new Error("Invalid translation response.");
        }

        res.json(data.translations.map(translation => translation.text));
    } catch (error) {
        console.error("Translation error:", error);
        res.status(500).json({ error: "Translation is temporarily unavailable." });
    }
});

/* Personal Assistant */
app.post("/api/assistant", async (req, res) => {
    const { message, language } = req.body;

    if (typeof message !== "string" || message.trim() === "" || message.length > 500) {
        return res.status(400).json({ error: "Invalid message." });
    }

    try {
        const menuitems = await getAvailableMenuItems();

        const menu = menuitems.map(item =>
            `${item.name} - ${item.category} - $${Number(item.price).toFixed(2)}`
        ).join("\n");

        const instructions = `
            You are the customer assistant for ${vendorName}, a bubble tea shop.

            Help customers choose drinks, answer menu questions,
            and explain how to place an order.

            Only recommend available drinks from the menu below.
            Do not invent drinks, prices, ingredients or allergen information.
            Keep responses short and friendly.
            Use plain text without Markdown.
            Respond in the selected language: ${language}.

            Customers can select Regular or Large size and Cold or Hot temperature.
            Customers can customize drink ingredients using None, Light, Less, Regular or Extra.
            Hot drinks do not contain ice.
            Large drinks and added or extra ingredients cost more.
            Seasonal drinks have higher prices and customization charges.

            To order, customers add drinks to their cart,
            select View Cart, and then select Place Order.

            You cannot submit orders or modify the cart yourself.

            Available menu:
            ${menu}
        `;

        const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "x-goog-api-key": process.env.GEMINI_API_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                system_instruction: {
                    parts: [{ text: instructions }]
                },
                contents: [{
                    parts: [{ text: message }]
                }],
                generationConfig: {
                    maxOutputTokens: 500
                }
            })
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const data = await response.json();

        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            throw new Error("No assistant response received.");
        }

        const reply = data.candidates[0].content.parts
            .filter(part => part.text && !part.thought)
            .map(part => part.text)
            .join("\n");

        if (!reply.trim()) {
            throw new Error("Empty assistant response.");
        }

        res.json({ reply });
    } catch (error) {
        console.error("Assistant error:", error);
        res.status(500).json({ error: "The assistant is temporarily unavailable." });
    }
});

/* Daily Boba Spin */
app.get("/api/spin/status", async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Sign in with Google to play." });
    }

    try {
        const result = await pool.query(`
            SELECT discountPercent AS discount, discountCode AS code, redeemed
            FROM DailySpin
            WHERE googleUserId = $1
              AND spinDate = (NOW() AT TIME ZONE 'America/Chicago')::date
        `, [req.user.id]);

        if (result.rows.length === 0) {
            return res.json({ canSpin: true });
        }

        const { discount, code, redeemed } = result.rows[0];
        res.json({ canSpin: false, discount, code, redeemed });
    } catch (error) {
        console.error("Spin status error:", error);
        res.status(500).json({ error: "Could not check spin status." });
    }
});

app.post("/api/spin", async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Sign in with Google to play." });
    }

    try {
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

        const code = "BOBA-" + crypto.randomBytes(6).toString("hex").toUpperCase();
        const result = await pool.query(`
            INSERT INTO DailySpin (googleUserId, spinDate, discountPercent, discountCode)
            VALUES ($1, (NOW() AT TIME ZONE 'America/Chicago')::date, $2, $3)
            ON CONFLICT (googleUserId, spinDate) DO NOTHING
            RETURNING discountPercent AS discount, discountCode AS code
        `, [req.user.id, discount, code]);

        if (result.rows.length === 0) {
            return res.status(409).json({ error: "You have already spun today." });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error("Daily spin error:", error);
        res.status(500).json({ error: "Could not spin the wheel." });
    }
});

/* Drink customization amounts */
async function getDrinkRecipe(client, id) {
    const result = await client.query(`
        SELECT mi.ingredientId AS id,
               mi.amountRequired AS amount,
               i.ingredientName AS name
        FROM MenuItemIngredient mi
        JOIN Ingredient i ON mi.ingredientId = i.ingredientId
        WHERE mi.itemId = $1 AND mi.amountRequired > 0
    `, [id]);

    return result.rows;
}

/* Shared checkout and inventory updates */
app.post("/api/orders", (req, res) => submitOrder(req, res, "Kiosk"));

app.post("/api/cashier/orders", (req, res) => submitOrder(req, res, "Cashier"));

async function submitOrder(req, res, orderSource) {
    const { items, discountCode: rawDiscountCode } = req.body || {};
    let discountCode = "";

    if (rawDiscountCode !== undefined) {
        if (typeof rawDiscountCode !== "string") {
            return res.status(400).json({ error: "Invalid discount code." });
        }

        discountCode = rawDiscountCode.trim().toUpperCase();

        if (discountCode.length > 50) {
            return res.status(400).json({ error: "Invalid discount code." });
        }
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Your cart is empty." });
    }

    for (const item of items) {
        if (!item || !Number.isInteger(item.id) || item.id <= 0 ||
            !Number.isInteger(item.quantity) || item.quantity <= 0) {
            return res.status(400).json({ error: "Invalid order information." });
        }

        const custom = item.customization;

        if (!custom ||
            !["Regular", "Large"].includes(custom.size) ||
            !["Cold", "Hot"].includes(custom.temperature) ||
            !custom.ingredients ||
            typeof custom.ingredients !== "object" ||
            Array.isArray(custom.ingredients)) {
            return res.status(400).json({ error: "Invalid drink customization." });
        }

        for (const [id, level] of Object.entries(custom.ingredients)) {
            if (!/^[1-9]\d*$/.test(id) ||
                typeof level !== "string" ||
                !Object.hasOwn(kioskLevels, level)) {
                return res.status(400).json({ error: "Invalid ingredient customization." });
            }
        }
    }

    let client;

    try {
        client = await pool.connect();
        await client.query("BEGIN");
        await client.query("LOCK TABLE Orders, OrderItem IN SHARE ROW EXCLUSIVE MODE");

        const orderResult = await client.query("SELECT COALESCE(MAX(orderId), 0) + 1 AS id FROM Orders");
        const itemResult = await client.query("SELECT COALESCE(MAX(orderItemId), 0) + 1 AS id FROM OrderItem");

        const orderId = Number(orderResult.rows[0].id);
        let orderItemId = Number(itemResult.rows[0].id);
        let totalCents = 0;

        const savedItems = [];
        const ingredients = await getKioskIngredients(client);

        // Verify drinks and calculate prices.
        for (const item of items) {
            const result = await client.query(
                "SELECT price, category, itemName AS name FROM MenuItem WHERE itemId = $1 AND availabilityStatus = TRUE",
                [item.id]
            );

            if (result.rows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(400).json({ error: "A drink in your cart is no longer available." });
            }

            const menuItem = result.rows[0];
            const custom = item.customization;

            if (isWater(menuItem.name) &&
                (custom.size !== "Regular" || custom.temperature !== "Cold")) {
                await client.query("ROLLBACK");
                return res.status(400).json({ error: "Only ice can be customized for this drink." });
            }

            if (menuItem.name.toLowerCase().includes("ice blended") &&
                custom.temperature === "Hot") {
                await client.query("ROLLBACK");
                return res.status(400).json({ error: "Ice blended drinks can only be served cold." });
            }

            const recipe = await getDrinkRecipe(client, item.id);
            const recipeIds = recipe.map(ingredient => Number(ingredient.id));

            if (recipe.length === 0) {
                await client.query("ROLLBACK");
                return res.status(400).json({ error: "This drink does not have an ingredient recipe." });
            }

            // Verify selected ingredients.
            for (const [id, level] of Object.entries(custom.ingredients)) {
                const ingredient = ingredients.find(row => String(row.id) === id);

                if (!ingredient) {
                    await client.query("ROLLBACK");
                    return res.status(400).json({ error: "Invalid drink ingredient." });
                }

                if (menuItem.name.toLowerCase() === "water" &&
                    ingredient.name.toLowerCase() !== "ice" &&
                    level !== kioskDefaultLevel(ingredient, recipeIds, custom.temperature)) {
                    await client.query("ROLLBACK");
                    return res.status(400).json({ error: "Water can only have its ice amount modified." });
                }

                if (menuItem.name.toLowerCase().includes("ice blended") &&
                    ingredient.name.toLowerCase() === "ice" &&
                    level !== kioskDefaultLevel(ingredient, recipeIds, "Cold")) {
                    await client.query("ROLLBACK");
                    return res.status(400).json({ error: "Ice blended drinks cannot have their ice amount modified." });
                }

                if (isWater(menuItem.name) && ingredient.name.toLowerCase() !== "ice") {
                    await client.query("ROLLBACK");
                    return res.status(400).json({ error: "Only ice can be customized for this drink." });
                }

                if (custom.temperature === "Hot" &&
                    ingredient.name.toLowerCase() === "ice" &&
                    level !== "None") {
                    await client.query("ROLLBACK");
                    return res.status(400).json({ error: "Hot drinks cannot contain ice." });
                }
            }

            const basePrice = kioskBasePrice(menuItem.price, menuItem.category);
            const details = kioskDetails(basePrice, menuItem.category, recipeIds, ingredients, custom, menuItem.name);
            const currentPriceCents = Math.round(details.price * 100);

            if (item.displayedPriceCents !== undefined &&
                item.displayedPriceCents !== currentPriceCents) {
                await client.query("ROLLBACK");
                return res.status(409).json({
                    error: "A drink price changed. Refresh the menu and review your order."
                });
            }

            totalCents += Math.round(details.price * 100) * item.quantity;

            savedItems.push({
                id: item.id,
                quantity: item.quantity,
                choice: details.choice,
                price: details.price.toFixed(2),
                customization: custom,
                recipe,
                recipeIds
            });
        }

        // Validate and lock today's discount before using it.
        let discountPercent = 0;

        if (discountCode !== "") {
            if (!req.isAuthenticated()) {
                await client.query("ROLLBACK");
                return res.status(401).json({ error: "You must be signed in to use a discount." });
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
                return res.status(400).json({ error: "This discount code is invalid, expired, or already used." });
            }

            discountPercent = Number(spinResult.rows[0].discount);
        }

        // Apply discount and sales tax.
        const discountCents = Math.round(totalCents * discountPercent / 100);
        const subtotalCents = totalCents - discountCents;
        const taxCents = Math.round(subtotalCents * 0.0825);
        const totalPrice = ((subtotalCents + taxCents) / 100).toFixed(2);

        // Identify the employee processing a cashier order.
        let employeeId = null;
        let cashierName = null;

        if (orderSource === "Cashier") {
            cashierName = req.user.fullName || req.user.firstName || null;
            const employee = await client.query(`
                SELECT employeeId AS id
                FROM Employee
                WHERE LOWER(email) = LOWER($1)
            `, [req.user.email]);

            if (employee.rows.length > 0) {
                employeeId = employee.rows[0].id;
            }
        }

        await client.query(`
            INSERT INTO Orders (
                orderId, timestamp, orderStatus, totalPrice,
                processedByEmployee, orderSource, cashierName
            )
            VALUES ($1, NOW() AT TIME ZONE 'UTC', 'Pending', $2, $3, $4, $5)
        `, [orderId, totalPrice, employeeId, orderSource, cashierName]);

        // Save drinks and deduct ingredients.
        for (const item of savedItems) {
            const custom = item.customization;

            // Include additional ingredients.
            for (const ingredient of ingredients) {
                const level = custom.ingredients[ingredient.id] ||
                    kioskDefaultLevel(ingredient, item.recipeIds, custom.temperature);

                if (level !== "None" &&
                    !item.recipeIds.includes(Number(ingredient.id))) {
                    item.recipe.push({
                        id: ingredient.id,
                        name: ingredient.name,
                        amount: ingredient.amount || 1
                    });
                }
            }

            // Deduct ingredient quantities.
            for (const ingredient of item.recipe) {
                let multiplier = 1;

                if (isKioskIngredient(ingredient.name)) {
                    const level = custom.ingredients[ingredient.id] ||
                        kioskDefaultLevel(ingredient, item.recipeIds, custom.temperature);

                    multiplier = kioskLevels[level];

                    if (custom.size === "Large") {
                        multiplier *= 1.25;
                    }
                }

                const amount = (Number(ingredient.amount) * item.quantity * multiplier).toFixed(2);

                if (Number(amount) === 0) {
                    continue;
                }

                const result = await client.query(`
                    UPDATE Ingredient
                    SET quantityAvailable = quantityAvailable - $1
                    WHERE ingredientId = $2
                      AND quantityAvailable >= $1
                `, [amount, ingredient.id]);

                if (result.rowCount === 0) {
                    await client.query("ROLLBACK");
                    return res.status(409).json({ error: `Not enough inventory for ${ingredient.name}.` });
                }
            }

            await client.query(`
                INSERT INTO OrderItem (
                    orderItemId, orderId, itemId,
                    amountPurchased, price, modifications
                )
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [orderItemId, orderId, item.id, item.quantity, item.price, item.choice]);

            orderItemId++;
        }

        // Mark the discount as used.
        if (discountCode !== "") {
            await client.query(`
                UPDATE DailySpin
                SET redeemed = TRUE
                WHERE discountCode = $1
            `, [discountCode]);
        }

        await client.query("COMMIT");

        res.status(201).json({ orderId, totalPrice, discountPercent });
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
}

/* Cashier and Kitchen pages */
app.get("/cashier", requireEmployee, (req, res) => renderOrderingMenu(res, "cashier", "Cashier"));

app.get("/kitchen", requireEmployee, (req, res) => res.render("kitchen", { vendorName }));

/* Kitchen orders */
app.get("/api/kitchen/orders", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT o.orderId AS id,
                   o.timestamp AT TIME ZONE 'UTC' AS time,
                   m.itemName AS name,
                   oi.amountPurchased AS quantity,
                   oi.modifications AS choice
            FROM Orders o
            JOIN OrderItem oi ON o.orderId = oi.orderId
            JOIN MenuItem m ON oi.itemId = m.itemId
            WHERE o.orderStatus = 'Pending'
            ORDER BY o.timestamp, o.orderId, oi.orderItemId
        `);

        const orders = [];

        for (const row of result.rows) {
            let order = orders.find(order => order.id === row.id);

            if (!order) {
                order = { id: row.id, time: row.time, items: [] };
                orders.push(order);
            }

            order.items.push({
                name: row.name,
                quantity: row.quantity,
                choice: row.choice
            });
        }

        res.set("Cache-Control", "no-store");
        res.json(orders);
    } catch (error) {
        console.error("Kitchen orders error:", error);
        res.status(500).json({ error: "Could not retrieve orders." });
    }
});

app.post("/api/kitchen/complete", async (req, res) => {
    const { id } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid order." });
    }

    try {
        const result = await pool.query(`
            UPDATE Orders
            SET orderStatus = 'Completed'
            WHERE orderId = $1 AND orderStatus = 'Pending'
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Order is no longer pending." });
        }

        res.json({ success: true });
    } catch (error) {
        console.error("Order completion error:", error);
        res.status(500).json({ error: "Could not complete order." });
    }
});

/* Manager Dashboard */
async function getAllMenuItems() {
    const result = await pool.query(`
        SELECT itemId AS id, itemName AS name, price, category, availabilityStatus AS available
        FROM MenuItem
        ORDER BY CASE WHEN LOWER(category) = 'other' THEN 1 ELSE 0 END,
         category, itemName
    `);
    return result.rows;
}

async function getInventory() {
    const result = await pool.query(`
        SELECT ingredientId AS id, ingredientName AS name, quantityAvailable AS quantity,
               reorderAmount AS reorder, unitOfMeasure AS unit,
               quantityAvailable < reorderAmount AS low
        FROM Ingredient
        ORDER BY ingredientName
    `);
    return result.rows;
}

async function getRecentOrders() {
    const result = await pool.query(`
        SELECT o.orderId AS id, o.timestamp AT TIME ZONE 'UTC' AS time,
               o.orderStatus AS status, o.totalPrice AS total,
               o.orderSource AS source, COALESCE(o.cashierName, e.employeeName) AS employee
        FROM Orders o
        LEFT JOIN Employee e ON e.employeeId = o.processedByEmployee
        ORDER BY o.timestamp DESC
        LIMIT $1
    `, [recentOrderLimit]);
    return result.rows;
}

/* Manager reports */
async function getSalesReport(start, end) {
    const result = await pool.query(`
        SELECT COUNT(*) AS orders,
               COALESCE(SUM(totalPrice), 0) AS total,
               COALESCE(AVG(totalPrice), 0) AS average
        FROM Orders
        WHERE (timestamp AT TIME ZONE 'UTC' AT TIME ZONE 'America/Chicago')::date
              BETWEEN $1::date AND $2::date
    `, [start, end]);
    return result.rows[0];
}

async function getDailySales(start, end) {
    const result = await pool.query(`
        SELECT TO_CHAR(sale_time::date, 'MM/DD/YYYY') AS day,
               SUM(totalPrice) AS total
        FROM (
            SELECT timestamp AT TIME ZONE 'UTC' AT TIME ZONE 'America/Chicago' AS sale_time,
                   totalPrice
            FROM Orders
        ) AS sales
        WHERE sale_time::date BETWEEN $1::date AND $2::date
        GROUP BY sale_time::date
        ORDER BY sale_time::date
    `, [start, end]);
    return result.rows;
}

async function getProductSales(start, end) {
    const result = await pool.query(`
        SELECT m.itemName AS name,
               SUM(oi.amountPurchased) AS quantity,
               SUM(oi.amountPurchased * oi.price) AS total
        FROM OrderItem oi
        JOIN Orders o ON oi.orderId = o.orderId
        JOIN MenuItem m ON oi.itemId = m.itemId
        WHERE (o.timestamp AT TIME ZONE 'UTC' AT TIME ZONE 'America/Chicago')::date
              BETWEEN $1::date AND $2::date
        GROUP BY m.itemId, m.itemName
        ORDER BY quantity DESC
    `, [start, end]);
    return result.rows;
}

app.get("/manager", requireEmployee, async (req, res) => {
    try {
        const menuitems = await getAllMenuItems();
        const inventory = await getInventory();

        const recipes = await pool.query(`
            SELECT itemId AS item, ingredientId AS ingredient, amountRequired AS amount
            FROM MenuItemIngredient
        `);

        const orders = await getRecentOrders();
        const salesTotal = orders.reduce((sum, order) => sum + Number(order.total), 0);

        const dates = await pool.query(`
            SELECT TO_CHAR((NOW() AT TIME ZONE 'America/Chicago')::date - 6, 'YYYY-MM-DD') AS start,
                TO_CHAR((NOW() AT TIME ZONE 'America/Chicago')::date, 'YYYY-MM-DD') AS end
        `);

        const start = req.query.start === undefined ? dates.rows[0].start : req.query.start;
        const end = req.query.end === undefined ? dates.rows[0].end : req.query.end;

        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        const validDate = value => typeof value === "string" && datePattern.test(value) &&
            !value.startsWith("0000-") && Number.isFinite(Date.parse(value)) &&
            new Date(value).toISOString().slice(0, 10) === value;

        if (!validDate(start) || !validDate(end) || start > end) {
            return res.status(400).send("Invalid report date range.");
        }

        const salesReport = await getSalesReport(start, end);
        const dailySales = await getDailySales(start, end);
        const productSales = await getProductSales(start, end);

        let maxSales = 1;

        for (const day of dailySales) {
            if (Number(day.total) > maxSales) {
                maxSales = Number(day.total);
            }
        }

        res.render("manager", {
            vendorName,
            menuitems,
            inventory,
            orders,
            salesTotal,
            recipes: recipes.rows,
            start,
            end,
            salesReport,
            dailySales,
            productSales,
            maxSales
        });
    } catch (error) {
        console.error("Manager dashboard error:", error);
        res.status(500).send("Manager dashboard is temporarily unavailable.");
    }
});

/* Manager menu management */
app.post("/api/manager/menu", async (req, res) => {
    const { id, name, category, price, available, ingredients } = req.body || {};

    if ((id !== null && (!Number.isInteger(id) || id <= 0)) ||
        typeof name !== "string" || !name.trim() || name.length > 100 ||
        typeof category !== "string" || !category.trim() || category.length > 50 ||
        !Number.isFinite(price) || price <= 0 || price > 99999999.99 ||
        typeof available !== "boolean" ||
        !Array.isArray(ingredients) || ingredients.length === 0) {
        return res.status(400).json({ error: "Please enter valid menu information and ingredients." });
    }

    const ingredientIds = new Set();

    for (const ingredient of ingredients) {
        if (!ingredient || typeof ingredient !== "object" || Array.isArray(ingredient) ||
            !Number.isInteger(ingredient.id) || ingredient.id <= 0 || ingredientIds.has(ingredient.id) ||
            !Number.isFinite(ingredient.amount) || ingredient.amount < 0.01 ||
            ingredient.amount > 99999999.99) {
            return res.status(400).json({ error: "Invalid ingredient quantity." });
        }

        ingredientIds.add(ingredient.id);
    }

    let client;
    try {
        client = await pool.connect();
        await client.query("BEGIN");

        let itemId = id;

        if (itemId === null) {
            // Generate a unique ID for the new menu item.
            await client.query("LOCK TABLE MenuItem IN SHARE ROW EXCLUSIVE MODE");

            const result = await client.query(`
                SELECT COALESCE(MAX(itemId), 0) + 1 AS id
                FROM MenuItem
            `);

            itemId = result.rows[0].id;

            await client.query(`
                INSERT INTO MenuItem (itemId, itemName, category, price, availabilityStatus)
                VALUES ($1, $2, $3, $4, $5)
            `, [itemId, name.trim(), category.trim(), price, available]);
        } else {
            const result = await client.query(`
                UPDATE MenuItem
                SET itemName = $2, category = $3, price = $4, availabilityStatus = $5
                WHERE itemId = $1
            `, [itemId, name.trim(), category.trim(), price, available]);

            if (result.rowCount === 0) {
                await client.query("ROLLBACK");
                return res.status(404).json({ error: "Menu item not found." });
            }

            await client.query(`
                DELETE FROM MenuItemIngredient
                WHERE itemId = $1
            `, [itemId]);
        }

        for (const ingredient of ingredients) {
            await client.query(`
                INSERT INTO MenuItemIngredient (itemId, ingredientId, amountRequired)
                VALUES ($1, $2, $3)
            `, [itemId, ingredient.id, ingredient.amount]);
        }

        await client.query("COMMIT");
        res.json({ success: true });
    } catch (error) {
        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Menu update error:", error);
        res.status(500).json({ error: "Could not save menu item." });
    } finally {
        if (client) {
            client.release();
        }
    }
});

/* Remove menu item */
app.post("/api/manager/menu/remove", async (req, res) => {
    const { id } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid menu item." });
    }

    try {
        const result = await pool.query(`
            UPDATE MenuItem
            SET availabilityStatus = false
            WHERE itemId = $1
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Menu item not found." });
        }

        res.json({ success: true });
    } catch (error) {
        console.error("Menu removal error:", error);
        res.status(500).json({ error: "Could not remove menu item." });
    }
});

/* Manager inventory management */
app.post("/api/manager/inventory", async (req, res) => {
    const { id, amount } = req.body;

    if (!Number.isInteger(id) || id <= 0 ||
        !Number.isFinite(amount) || amount < 0.01 || amount > 99999999.99) {
        return res.status(400).json({ error: "Invalid restock amount." });
    }

    try {
        const result = await pool.query(`
            UPDATE Ingredient
            SET quantityAvailable = quantityAvailable + $1
            WHERE ingredientId = $2
        `, [amount, id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Ingredient not found." });
        }

        res.json({ success: true });
    } catch (error) {
        console.error("Inventory update error:", error);
        res.status(500).json({ error: "Could not update inventory." });
    }
});

/* Restock all low-stock ingredients */
app.post("/api/manager/inventory/restock-all", async (req, res) => {
    try {
        const result = await pool.query(`
            UPDATE Ingredient
            SET quantityAvailable = reorderAmount
            WHERE quantityAvailable < reorderAmount
        `);

        res.json({ updated: result.rowCount });
    } catch (error) {
        console.error("Restock all error:", error);
        res.status(500).json({ error: "Could not restock inventory." });
    }
});

/* Server shutdown */
async function shutdown() {
    await pool.end();
    process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
