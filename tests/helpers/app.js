const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function loadApp({ pool = {}, fetch = async () => { throw new Error("Unexpected fetch"); } } = {}) {
    const routes = new Map();
    const app = {
        set() {}, use() {}, listen() {},
        get(route, ...handlers) { routes.set(`GET ${route}`, handlers.at(-1)); },
        post(route, ...handlers) { routes.set(`POST ${route}`, handlers.at(-1)); }
    };
    const middleware = () => () => {};
    const express = Object.assign(() => app, { static: middleware, json: middleware });
    const passport = {
        use() {}, serializeUser() {}, deserializeUser() {},
        initialize: middleware, session: middleware, authenticate: middleware
    };
    const dependencies = {
        express,
        "express-session": middleware,
        passport,
        "passport-google-oauth20": { Strategy: function () {} },
        pg: { Pool: function () { return pool; } },
        dotenv: { config() {} }
    };
    const filename = path.resolve(__dirname, "../../backend/index.js");
    vm.runInNewContext(fs.readFileSync(filename, "utf8"), {
        require(name) {
            if (name === "path" || name === "crypto") return require(name);
            if (name === "./public/js/customization") return require(path.resolve(path.dirname(filename), name));
            if (Object.hasOwn(dependencies, name)) return dependencies[name];
            throw new Error(`Unexpected dependency: ${name}`);
        },
        __dirname: path.dirname(filename),
        process: { env: {}, on() {} },
        console: { log() {}, error() {} },
        fetch
    }, { filename });

    async function request(method, route, request = {}) {
        const handler = routes.get(`${method} ${route}`);
        if (!handler) throw new Error(`Unknown route: ${method} ${route}`);
        const response = {
            statusCode: 200,
            status(code) { this.statusCode = code; return this; },
            json(body) { this.body = JSON.parse(JSON.stringify(body)); return this; },
            send(body) { this.body = body; return this; },
            render(view, data) { this.view = view; this.data = data; return this; },
            set() { return this; }
        };
        await handler({ query: {}, isAuthenticated: () => true, user: {}, ...request }, response);
        return response;
    }

    return { request, routes, pool };
}

module.exports = { loadApp };
