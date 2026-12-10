/* Kitchen order display */
const kitchenOrders = document.getElementById("kitchen-orders");
const kitchenCount = document.getElementById("kitchen-count");
const kitchenEmpty = document.getElementById("kitchen-empty");
const kitchenStatus = document.getElementById("kitchen-status");

let currentLoad = null;
let completingOrder = false;
let previousOrders = "";

function displayOrders(orders) {
    kitchenOrders.replaceChildren();
    kitchenCount.textContent = orders.length + " active orders";
    kitchenEmpty.hidden = orders.length !== 0;

    for (const order of orders) {
        const card = document.createElement("article");
        card.className = "kitchen-card";

        const header = document.createElement("div");
        header.className = "kitchen-card-header";

        const title = document.createElement("h2");
        title.textContent = "Order #" + order.id;

        const time = document.createElement("span");
        time.textContent = new Date(order.time).toLocaleTimeString("en-US", {
            timeZone: "America/Chicago",
            hour: "numeric",
            minute: "2-digit"
        });

        const elapsed = document.createElement("span");
        elapsed.className = "kitchen-elapsed";
        elapsed.dataset.time = order.time;

        header.append(title, time, elapsed);

        const items = document.createElement("div");
        items.className = "kitchen-items";

        for (const item of order.items) {
            const row = document.createElement("div");
            row.className = "kitchen-item";

            const name = document.createElement("strong");
            name.textContent = item.quantity + " × " + item.name;

            const choice = document.createElement("p");
            choice.textContent = item.choice || "Default Recipe";

            row.append(name, choice);
            items.appendChild(row);
        }

        const button = document.createElement("button");
        button.type = "button";
        button.className = "button button-light kitchen-complete";
        button.textContent = "Complete Order";
        button.addEventListener("click", () => completeOrder(order.id, button));

        card.append(header, items, button);
        kitchenOrders.appendChild(card);
    }
}

/* Order elapsed time */
function updateElapsedTimes() {
    for (const element of document.querySelectorAll(".kitchen-elapsed")) {
        const minutes = Math.max(0, Math.floor(
            (Date.now() - new Date(element.dataset.time).getTime()) / 60000
        ));

        element.textContent = minutes + " min elapsed";
    }
}

/* Retrieve incoming orders */
function loadOrders() {
    if (currentLoad || completingOrder) {
        return;
    }

    currentLoad = refreshOrders().finally(function () {
        currentLoad = null;
    });
}

async function refreshOrders() {
    try {
        const response = await fetch("/api/kitchen/orders");

        if (!response.ok) {
            throw new Error("Could not retrieve orders.");
        }

        const orders = await response.json();
        const currentOrders = JSON.stringify(orders);

        if (currentOrders !== previousOrders) {
            displayOrders(orders);
            previousOrders = currentOrders;
        }

        updateElapsedTimes();
        kitchenStatus.textContent = "";
    } catch (error) {
        kitchenStatus.textContent = error.message;
    }
}

/* Complete an order */
async function completeOrder(id, button) {
    if (completingOrder) {
        return;
    }

    completingOrder = true;
    button.disabled = true;
    button.textContent = "Completing...";

    try {
        if (currentLoad) {
            await currentLoad;
        }

        const response = await fetch("/api/kitchen/complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id })
        });

        const data = await response.json();

        if (!response.ok && response.status !== 404) {
            throw new Error(data.error || "Could not complete order.");
        }

        await refreshOrders();
    } catch (error) {
        kitchenStatus.textContent = error.message;
    } finally {
        completingOrder = false;
        button.disabled = false;
        button.textContent = "Complete Order";
    }
}

/* Initial load and polling */
loadOrders();
setInterval(loadOrders, 2000);

/* Live kitchen clock */
function updateClock() {
    document.getElementById("kitchen-clock").textContent =
        new Date().toLocaleTimeString("en-US", {
            timeZone: "America/Chicago"
        });
}

updateClock();
setInterval(updateClock, 1000);