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

function addDrink(button) {
    if (submitting) {
        return;
    }

    const id = Number(button.dataset.id);
    const existing = order.find(drink => drink.id === id && drink.choice === "");

    if (existing) {
        existing.quantity++;
    } else {
        order.push({
            id: id,
            name: button.dataset.name,
            price: Number(button.dataset.price),
            quantity: 1,
            choice: ""
        });
    }

    orderStatus.textContent = "";
    displayOrder();
}

for (const button of drinkButtons) {
    button.addEventListener("click", function () {
        addDrink(button);
    });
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

        const decrease = createOrderButton("−", function () {
            changeQuantity(i, -1);
        }, "Remove one " + drink.name);

        const quantity = document.createElement("span");
        quantity.textContent = drink.quantity;

        const increase = createOrderButton("+", function () {
            changeQuantity(i, 1);
        }, "Add one " + drink.name);

        const edit = createOrderButton("Edit", function () {
            openCustomization(i);
        }, "Customize " + drink.name);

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
    clearOrder.disabled = order.length === 0 || submitting;
}

clearOrder.addEventListener("click", function () {
    if (submitting) {
        return;
    }

    order = [];
    orderStatus.textContent = "";
    displayOrder();
});

/* Drink customization */
const customizeDialog = document.getElementById("customize-dialog");
const customizeForm = document.getElementById("customize-form");

let editingIndex = -1;

function openCustomization(index) {
    if (submitting) {
        return;
    }

    editingIndex = index;

    const drink = order[index];
    const button = document.querySelector(
        `.cashier-drink[data-id="${drink.id}"]`
    );

    document.getElementById("customize-title").textContent = drink.name;

    displayCustomizationOptions(button, customizeForm);

    const choices = drink.choice.split(", ");

    for (const input of customizeForm.querySelectorAll("input")) {
        if (choices.includes(`${input.value} ${input.name}`)) {
            input.checked = true;
        }
    }

    customizeDialog.showModal();
}

document.getElementById("close-customize").addEventListener("click", function () {
    customizeDialog.close();
});

customizeForm.addEventListener("submit", function (event) {
    event.preventDefault();

    order[editingIndex].choice = getCustomizationChoice(customizeForm);

    customizeDialog.close();
    displayOrder();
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

    const items = [];

    for (const drink of order) {
        items.push({
            id: drink.id,
            quantity: drink.quantity,
            choice: drink.choice
        });
    }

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