# Pearl Theory — Troupe 06

A web-based point-of-sale (POS) system for a fictional bubble tea shop, developed for CSCE 331 at Texas A&M University.

## Overview

Pearl Theory is a web application designed to manage customer ordering and daily operations for a bubble tea shop. It provides separate interfaces for customers, cashiers, managers, and kitchen staff, with a focus on usability, accessibility, and efficient order management.

The application is built using Node.js, Express, EJS, and PostgreSQL, with additional Open-Meteo API integrations to enhance the user experience.

For detailed development progress and changes, refer to the repository's GitHub Releases.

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

Open `http://localhost:3000` to access the application.

## Project Structure

| Directory | Contents |
|---|---|
| `backend/views/` | EJS templates for the interfaces |
| `backend/public/` | CSS and client-side JavaScript |
| `backend/index.js` | Express server, routes, and database connection |
| `database/` | Database resources |
| `tests/` | Project test cases |
