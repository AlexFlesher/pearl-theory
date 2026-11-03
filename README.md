# Pearl Theory — Troupe 06

A web-based point-of-sale (POS) system for a fictional bubble tea shop, developed for CSCE 331 at Texas A&M University. The application uses Node.js, Express, EJS, and PostgreSQL to provide separate interfaces for customers and employees.

## Sprint 1

The initial release establishes a deployed web application with the following functionality:

- Portal Hub linking to the Manager, Cashier, Customer, and Kitchen interfaces.
- Customer Kiosk displaying available drinks and prices from PostgreSQL.
- Menu search and category filtering.
- Weather-based drink recommendations using the Open-Meteo API.

The Manager, Cashier, and Kitchen interfaces currently serve as placeholders for future development.

## Run Locally

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm ci
```

Create a `.env` file in `backend/` using `.env.example` and enter the PostgreSQL credentials.

Start the server:

```bash
npm start
```

Open `http://localhost:3000` to access the Portal Hub.

## Project Structure

| Directory | Contents |
|---|---|
| `backend/views/` | EJS templates for the interfaces |
| `backend/public/` | CSS and client-side JavaScript |
| `backend/index.js` | Express server, routes, and database connection |
| `database/` | Database resources from Project 2 |
| `tests/` | Sprint 1 test cases |