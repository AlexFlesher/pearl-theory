const searchInput = document.getElementById("menu-search");
const filterButtons = document.querySelectorAll(".filter-button");
const drinkCards = document.querySelectorAll(".drink-card");
const menuCount = document.getElementById("menu-count");
const menuEmpty = document.getElementById("menu-empty");
let selectedCategory = "All";

function filterMenu() {
    const search = searchInput.value.trim().toLowerCase();
    let count = 0;

    for (const card of drinkCards) {
        const matchesCategory = selectedCategory === "All" || card.dataset.category === selectedCategory;
        const matchesName = card.dataset.name.includes(search);
        card.hidden = !(matchesCategory && matchesName);

        if (!card.hidden) {
            count++;
        }
    }

    let label = "drinks";
    if (count === 1) {
        label = "drink";
    }

    menuCount.textContent = `${count} ${label} available`;
    menuEmpty.hidden = count !== 0;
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

searchInput.addEventListener("input", filterMenu);
filterMenu();

let cart = [];

try {
    cart = JSON.parse(localStorage.getItem("cart")) || [];
} catch (error) {
    cart = [];
}

const menuSection = document.querySelector(".menu-section");
const cartSection = document.getElementById("cart-section");
const confirmationSection = document.getElementById("confirmation-section");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartStatus = document.getElementById("cart-status");

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCart();
}

function addDrink(button, choice = "") {
    const id = button.dataset.id;
    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    const existing = cart.find(drink =>
        drink.id === id && (drink.choice || "") === choice
    );

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ id, name, price, quantity: 1, choice });
    }

    saveCart();
    cartStatus.textContent = `${name} added to cart.`;
}

for (const button of document.querySelectorAll(".drink-card .add-to-cart")) {
    button.addEventListener("click", function () {
        addDrink(button);
    });
}

const dialog = document.getElementById("customize-dialog");
const customizeForm = document.getElementById("customize-form");
let selectedDrink;
let editingIndex = -1;

function openCustomization(button, index) {
    selectedDrink = button;
    editingIndex = index;

    document.getElementById("customize-title").textContent = selectedDrink.dataset.name;
    document.getElementById("customize-price").textContent =
        `$${Number(selectedDrink.dataset.price).toFixed(2)}`;

    customizeForm.reset();

    if (editingIndex >= 0) {
        const choices = (cart[editingIndex].choice || "").split(", ");

        for (const input of customizeForm.querySelectorAll("input")) {
            const option = `${input.value} ${input.name}`;

            if (choices.includes(option)) {
                input.checked = true;
            }
        }
    }

    dialog.showModal();
}

for (const button of document.querySelectorAll(".customize-button")) {
    button.addEventListener("click", function () {
        const drinkButton = button.closest(".drink-card").querySelector(".add-to-cart");
        openCustomization(drinkButton, -1);
    });
}

document.getElementById("close-customize").addEventListener("click", function () {
    dialog.close();
});

dialog.addEventListener("close", function () {
    editingIndex = -1;
});

customizeForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const changes = [];

    for (const input of customizeForm.querySelectorAll("input:checked")) {
        if (input.value !== "Regular") {
            changes.push(`${input.value} ${input.name}`);
        }
    }

    const choice = changes.join(", ");

    if (editingIndex >= 0) {
        cart[editingIndex].choice = choice;
        saveCart();
        cartStatus.textContent = `${cart[editingIndex].name} updated.`;
    } else {
        addDrink(selectedDrink, choice);
    }

    dialog.close();
});

function changeQuantity(index, amount) {
    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();

    const rows = cartItems.querySelectorAll(".cart-item");
    const row = rows[Math.min(index, rows.length - 1)];

    if (row) {
        let selector = ".decrease";

        if (amount > 0) {
            selector = ".increase";
        }

        row.querySelector(selector).focus();
    } else {
        document.getElementById("back-button").focus();
    }
}

function displayCart() {
    cartItems.replaceChildren();
    let total = 0;
    let count = 0;

    for (let i = 0; i < cart.length; i++) {
        const drink = cart[i];
        total += drink.price * drink.quantity;
        count += drink.quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

        const name = document.createElement("span");
        let description = drink.name;

        if (drink.choice) {
            description += ` (${drink.choice})`;
        }

        name.textContent = `${description} - $${Number(drink.price).toFixed(2)}`;

        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "edit";
        edit.textContent = "Edit";
        edit.setAttribute("aria-label", `Edit ${drink.name}`);
        edit.addEventListener("click", function () {
            const button = document.querySelector(`.add-to-cart[data-id="${drink.id}"]`);

            if (button) {
                openCustomization(button, i);
            }
        });

        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.className = "decrease";
        decrease.textContent = "−";
        decrease.setAttribute("aria-label", `Remove one ${drink.name}`);
        decrease.addEventListener("click", function () {
            changeQuantity(i, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = `Qty: ${drink.quantity}`;

        const increase = document.createElement("button");
        increase.type = "button";
        increase.className = "increase";
        increase.textContent = "+";
        increase.setAttribute("aria-label", `Add one ${drink.name}`);
        increase.addEventListener("click", function () {
            changeQuantity(i, 1);
        });

        row.append(name, edit, decrease, quantity, increase);
        cartItems.appendChild(row);
    }

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty.";
    }

    document.getElementById("cart-total").textContent = total.toFixed(2);
    cartCount.textContent = count;
    document.getElementById("checkout-button").disabled = cart.length === 0;
}

function showSection(section) {
    menuSection.hidden = section !== menuSection;
    cartSection.hidden = section !== cartSection;
    confirmationSection.hidden = section !== confirmationSection;
    document.getElementById("skip-menu").hidden = section !== menuSection;

    if (section === menuSection) {
        document.getElementById("menu-title").focus();
    }

    if (section === cartSection) {
        document.getElementById("cart-title").focus();
    }

    if (section === confirmationSection) {
        document.getElementById("confirmation-title").focus();
    }
}

document.getElementById("cart-button").addEventListener("click", function () {
    showSection(cartSection);
});

document.getElementById("back-button").addEventListener("click", function () {
    showSection(menuSection);
});

document.getElementById("checkout-button").addEventListener("click", async function () {
    if (cart.length === 0) {
        return;
    }

    const checkoutButton = document.getElementById("checkout-button");
    const orderError = document.getElementById("order-error");

    checkoutButton.disabled = true;
    checkoutButton.textContent = "Placing Order...";
    orderError.textContent = "";

    // Prepare the cart for submission
    const items = [];

    for (const drink of cart) {
        items.push({
            id: Number(drink.id),
            quantity: drink.quantity,
            choice: drink.choice || ""
        });
    }

    try {
        // Send the order to the backend
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ items })
        });

        const contentType = response.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
            const message = await response.text();

            console.error("Server response:", response.status, message);

            throw new Error("Order failed. Server returned status " + response.status);
        }

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Could not place your order.");
        }

        // Show confirmation and clear the cart
        document.getElementById("confirmation-order-number").textContent =
            `Your order number is #${result.orderId}.`;

        cart = [];
        saveCart();
        showSection(confirmationSection);

        cartStatus.textContent = `Order #${result.orderId} placed successfully.`;

    } catch (error) {
        orderError.textContent = error.message;

    } finally {
        checkoutButton.textContent = "Place Order";
        checkoutButton.disabled = cart.length === 0;
    }
});

document.getElementById("new-order-button").addEventListener("click", function () {
    showSection(menuSection);
});

const panel = document.getElementById("accessibility-panel");
const accessibilityButton = document.getElementById("accessibility-toggle");
const contrastToggle = document.getElementById("contrast-toggle");
const motionToggle = document.getElementById("motion-toggle");
const sizeButtons = document.querySelectorAll(".size-button");

let textSize = localStorage.getItem("text-size") || "normal";

contrastToggle.checked = localStorage.getItem("high-contrast") === "true";
motionToggle.checked = localStorage.getItem("reduce-motion") === "true";

function applySettings() {
    document.documentElement.dataset.size = textSize;
    document.documentElement.classList.toggle("high-contrast", contrastToggle.checked);
    document.documentElement.classList.toggle("reduce-motion", motionToggle.checked);

    for (const button of sizeButtons) {
        button.setAttribute("aria-pressed", String(button.dataset.size === textSize));
    }

    localStorage.setItem("text-size", textSize);
    localStorage.setItem("high-contrast", contrastToggle.checked);
    localStorage.setItem("reduce-motion", motionToggle.checked);
}

function closePanel() {
    panel.hidden = true;
    accessibilityButton.setAttribute("aria-expanded", "false");
}

accessibilityButton.addEventListener("click", function () {
    panel.hidden = !panel.hidden;
    accessibilityButton.setAttribute("aria-expanded", String(!panel.hidden));

    if (!panel.hidden) {
        panel.querySelector('.size-button[aria-pressed="true"]').focus();
    } else {
        accessibilityButton.focus();
    }
});

document.getElementById("close-accessibility").addEventListener("click", function () {
    closePanel();
    accessibilityButton.focus();
});

for (const button of sizeButtons) {
    button.addEventListener("click", function () {
        textSize = button.dataset.size;
        applySettings();
    });
}

contrastToggle.addEventListener("change", applySettings);
motionToggle.addEventListener("change", applySettings);

document.getElementById("reset-accessibility").addEventListener("click", function () {
    textSize = "normal";
    contrastToggle.checked = false;
    motionToggle.checked = false;
    applySettings();
});

document.addEventListener("click", function (event) {
    if (!event.target.closest(".accessibility-wrapper")) {
        closePanel();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden) {
        closePanel();
        accessibilityButton.focus();
        return;
    }

    if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }

    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        return;
    }

    const button = event.target;
    const isFilter = button.matches(".filter-button");
    const isCustomize = button.matches(".customize-button");
    const isDrink = button.matches(".drink-card .add-to-cart");

    if (!isFilter && !isCustomize && !isDrink) {
        return;
    }

    if (isFilter && ["ArrowUp", "ArrowDown"].includes(event.key)) {
        return;
    }

    let buttons = Array.from(filterButtons);
    let columns = 1;

    if (!isFilter) {
        let selector = ".add-to-cart";

        if (isCustomize) {
            selector = ".customize-button";
        }

        buttons = Array.from(document.querySelectorAll(".drink-card:not([hidden]) " + selector));
        columns = getComputedStyle(document.querySelector(".drink-grid")).gridTemplateColumns.split(" ").length;
    }

    let next = buttons.indexOf(button);

    if (event.key === "ArrowLeft") {
        next--;
    }

    if (event.key === "ArrowRight") {
        next++;
    }

    if (event.key === "ArrowUp") {
        next -= columns;
    }

    if (event.key === "ArrowDown") {
        next += columns;
    }

    if (buttons[next]) {
        event.preventDefault();
        buttons[next].focus();
    }
});

applySettings();
displayCart();