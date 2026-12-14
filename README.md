# Pearl Theory

A web-based point-of-sale (POS) system for a fictional bubble tea shop.

## Overview

Pearl Theory provides four integrated interfaces for customers, cashiers, managers, and kitchen staff to support ordering, inventory management, and daily restaurant operations.

The application also features personalized drink recommendations, an AI assistant, daily rewards, custom drink imagery, sound effects, and accessibility settings.

Built using Node.js, Express, EJS, JavaScript, and PostgreSQL, with Google OAuth authentication and external API integrations.

## Live Website

Pearl Theory is publicly hosted on Render:

**https://pearl-theory.onrender.com**

## Using the Application

The Portal Hub provides access to four interfaces:

- **Customer Kiosk:** Browse the menu, customize drinks, receive recommendations, and place orders.
- **Cashier Screen:** Create, customize, and submit orders on behalf of customers.
- **Kitchen Display:** View pending orders and mark them as completed once prepared.
- **Manager Dashboard:** Manage menu items, restock inventory, review recent orders, and generate sales reports.

Orders submitted through the Customer Kiosk or Cashier Screen appear as pending on the Kitchen Display. Inventory is automatically deducted when an order is placed.

The Portal Hub and Customer Kiosk are accessible to guests. All employee interfaces and certain customer features require users to sign in with a Google account.

## Running Locally

Node.js 22 or newer and PostgreSQL are required.

### Database Setup

The `database` directory contains the files needed to set up a fresh PostgreSQL database with the application's menu, ingredients, and recipes.

From the repository root, run the following commands:

```bash
createdb -h localhost -U postgres pearl_theory_local
psql -h localhost -U postgres -d pearl_theory_local -v ON_ERROR_STOP=1 -f database/schema.sql
psql -h localhost -U postgres -d pearl_theory_local -v ON_ERROR_STOP=1 -f database/seed.sql
```

The database starts without historical orders or user records.

### Application Setup

1. Navigate to the backend directory and install dependencies:

   ```bash
   cd backend
   npm ci
   ```

2. Create a `.env` file using `.env.example` as a reference. Configure the PostgreSQL connection using your local database credentials:

   ```env
   PSQL_HOST=localhost
   PSQL_PORT=5432
   PSQL_DATABASE=pearl_theory_local
   PSQL_USER=postgres
   PSQL_PASSWORD=your_password
   ```

3. Configure a Google OAuth client with the following authorized redirect URI:

   ```
   http://localhost:3000/auth/google/callback
   ```

   Add the Google Client ID and Client Secret to `.env`.

4. Generate a session secret and add it to `.env`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. Configure the DeepL and Gemini API credentials in `.env` for translation and AI assistant functionality.

6. Start the server:

   ```bash
   npm start
   ```

7. Open `http://localhost:3000` in your browser.

## Testing

Run the automated backend tests from the repository root:

```bash
node --test tests/*.test.js
```

These tests use mocked database and API responses and do not require live credentials.

## Contributors

Originally developed as a team project at Texas A&M University.

- Alex Flesher
- Akil Sakthivel
- Aldiyar Seidaliyev
- Angel Vega
- Devon Leerssen
