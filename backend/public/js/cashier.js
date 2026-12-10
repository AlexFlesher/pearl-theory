/* Menu filtering */
const cashierSearch = document.getElementById("cashier-search");
const filterButtons = document.querySelectorAll(".filter-button");
const drinkButtons = document.querySelectorAll(".cashier-drink");

let selectedCategory = "All";

function filterMenu() {
    const search = cashierSearch.value.trim().toLowerCase();
    let count = 0;

    for (const button of drinkButtons) {
        const matchesCategory = selectedCategory === "All" ||
            button.dataset.category === selectedCategory;
        const matchesName = button.dataset.name.toLowerCase().includes(search);

        button.hidden = !(matchesCategory && matchesName);

        if (!button.hidden) {
            count++;
        }
    }

    document.getElementById("cashier-empty").hidden = count !== 0;
}

for (const button of filterButtons) {
    button.addEventListener("click", function () {
        selectedCategory = button.dataset.category;

        for (const other of filterButtons) {
            other.setAttribute("aria-pressed", String(other === button));
        }

        filterMenu();
    });
}

cashierSearch.addEventListener("input", filterMenu);

/* Current order */
const orderItems = document.getElementById("cashier-items");
const orderStatus = document.getElementById("cashier-status");
const submitOrder = document.getElementById("submit-order");
const clearOrder = document.getElementById("clear-order");

let order = [];
let submitting = false;

function addDrink(button, customization) {
    const id = Number(button.dataset.id);
    const { price, choice } = getDrinkDetails(button, customization);
    const existing = order.find(drink => drink.id === id && drink.choice === choice);

    if (existing) {
        existing.quantity++;
    } else {
        order.push({
            id,
            name: button.dataset.name,
            price,
            quantity: 1,
            choice,
            customization
        });
    }

    orderStatus.textContent = "";
    displayOrder();
}

for (const button of drinkButtons) {
    button.addEventListener("click", () => openCustomization(button, -1));
}

function changeQuantity(index, amount) {
    if (submitting) {
        return;
    }

    order[index].quantity += amount;

    if (order[index].quantity <= 0) {
        order.splice(index, 1);
    }

    displayOrder();
}

function createOrderButton(text, action, label) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", action);
    button.disabled = submitting;

    return button;
}

function displayOrder() {
    orderItems.replaceChildren();

    let count = 0;
    let subtotalCents = 0;

    for (let i = 0; i < order.length; i++) {
        const drink = order[i];

        count += drink.quantity;
        subtotalCents += Math.round(drink.price * 100) * drink.quantity;

        const row = document.createElement("div");
        row.className = "cashier-order-item";

        const name = document.createElement("strong");
        name.textContent = drink.name;

        const choice = document.createElement("p");
        choice.textContent = drink.choice || "Regular";

        const controls = document.createElement("div");
        controls.className = "cashier-item-controls";

        const decrease = createOrderButton("−", () => changeQuantity(i, -1), "Remove one " + drink.name);

        const quantity = document.createElement("span");
        quantity.textContent = drink.quantity;

        const increase = createOrderButton("+", () => changeQuantity(i, 1), "Add one " + drink.name);

        const edit = createOrderButton("Edit", () => editDrink(i), "Customize " + drink.name);

        const price = document.createElement("strong");
        price.className = "cashier-item-price";
        price.textContent = "$" + (drink.price * drink.quantity).toFixed(2);

        controls.append(decrease, quantity, increase, edit, price);
        row.append(name, choice, controls);
        orderItems.appendChild(row);
    }

    if (order.length === 0) {
        orderItems.textContent = "No items in the current order.";
    }

    const taxCents = Math.round(subtotalCents * 0.0825);

    document.getElementById("cashier-count").textContent = count + " items";
    document.getElementById("cashier-subtotal").textContent = (subtotalCents / 100).toFixed(2);
    document.getElementById("cashier-tax").textContent = (taxCents / 100).toFixed(2);
    document.getElementById("cashier-total").textContent = ((subtotalCents + taxCents) / 100).toFixed(2);

    submitOrder.disabled = order.length === 0 || submitting;
    clearOrder.disabled = submitOrder.disabled;
}

clearOrder.addEventListener("click", function () {
    if (submitting) {
        return;
    }

    if (!confirm("Are you sure you want to clear this order?")) {
        return;
    }

    order = [];
    orderStatus.textContent = "";
    displayOrder();
});

/* Drink customization */
let editingIndex = -1;

function openCustomization(button, index) {
    if (submitting) return;

    editingIndex = index;

    let customization = defaultCustomization();

    if (index >= 0) {
        customization = order[index].customization;
    }

    openDrinkCustomization(button, customization, index >= 0);
}

function editDrink(index) {
    const button = document.querySelector(`.cashier-drink[data-id="${order[index].id}"]`);
    openCustomization(button, index);
}

customizeForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const customization = readCustomization();
    const { price, choice } = getDrinkDetails(selectedDrink, customization);

    if (editingIndex >= 0) {
        order[editingIndex].choice = choice;
        order[editingIndex].price = price;
        order[editingIndex].customization = customization;

        displayOrder();
    } else {
        addDrink(selectedDrink, customization);
    }

    customizeDialog.close();
});

/* Order submission */
submitOrder.addEventListener("click", async function () {
    if (order.length === 0 || submitting) {
        return;
    }

    submitting = true;
    submitOrder.textContent = "Submitting...";
    orderStatus.textContent = "";
    displayOrder();

    const items = order.map(drink => ({
        id: drink.id,
        quantity: drink.quantity,
        displayedPriceCents: Math.round(Number(drink.price) * 100),
        choice: "",
        customization: drink.customization
    }));

    try {
        const response = await fetch("/api/cashier/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not submit order.");
        }

        order = [];
        orderStatus.textContent = `Order #${data.orderId} submitted successfully. Total: $${Number(data.totalPrice).toFixed(2)}`;
    } catch (error) {
        orderStatus.textContent = error.message;
    } finally {
        submitting = false;
        submitOrder.textContent = "Submit Order";
        displayOrder();
    }
});

displayOrder(); 