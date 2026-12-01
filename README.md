# Pearl Theory — Troupe 06

A web-based point-of-sale (POS) system for a fictional bubble tea shop, developed for CSCE 331 at Texas A&M University.

## Overview

Pearl Theory provides interfaces for customers, cashiers, managers, and kitchen staff to support ordering, inventory management, and daily restaurant operations.

Built using Node.js, Express, EJS, and PostgreSQL, with Google OAuth authentication and external API integrations.

## Live Website

Pearl Theory is publicly hosted on Render and can be accessed at:

**https://project3-troupe06.onrender.com**

## Using the Application

The Portal Hub provides access to four interfaces:

- **Customer Kiosk:** Browse the menu, customize drinks, and place orders on your own.
- **Cashier Screen:** Create, customize, and submit orders on behalf of customers.
- **Kitchen Display:** View pending orders and mark them as completed once prepared.
- **Manager Dashboard:** Manage menu items, restock inventory, review recent orders, and generate sales reports.

Orders submitted through the Customer Kiosk or Cashier Screen are marked as pending and appear on the Kitchen Display. Inventory is automatically deducted when an order is placed. All employee interfaces and certain features of the Customer Kiosk require users to sign in with a Google account.

## Running Locally

Node.js 22 or newer is recommended.

1. Navigate to the backend directory and install dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file using `.env.example` as a reference and fill in the required PostgreSQL, Google OAuth, DeepL, and Gemini credentials.

3. For Google OAuth, obtain the Client ID and Client Secret from the project maintainer. Ensure your Google account is registered as a test user if required.

4. Generate a session secret and add it to `.env`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. Start the server:

   ```bash
   npm start
   ```

6. Open `http://localhost:3000` in your browser.

## Testing

Run the automated backend tests from the root directory:

```bash
node --test tests/*.test.js
```

These tests use mocked database and API responses and do not require live credentials.

## Authentication

Pearl Theory uses Google OAuth for authentication. The Portal Hub and Customer Kiosk are accessible to guests, while the Manager, Cashier, and Kitchen interfaces require Google sign-in.

Users can sign in or out using the profile dropdown in the top-right corner.
