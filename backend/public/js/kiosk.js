
const searchInput = document.getElementById("menu-search");
const filterButtons = document.querySelectorAll(".filter-button");
const drinkCards = document.querySelectorAll(".drink-card");
const menuCount = document.getElementById("menu-count");
const menuEmpty = document.getElementById("menu-empty");
let selectedCategory = "All";

function filterMenu() {
    const search = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    for (const card of drinkCards) {
        const matchesCategory = selectedCategory === "All" || card.dataset.category === selectedCategory;
        const matchesName = card.dataset.name.includes(search);

        card.hidden = !(matchesCategory && matchesName);

        if (!card.hidden) visibleCount++;
    }

    menuCount.textContent = `${visibleCount} drink${visibleCount === 1 ? "" : "s"} available`;
    menuEmpty.hidden = visibleCount !== 0;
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

let cart = JSON.parse(localStorage.getItem("cart")) || [];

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

for (const button of document.querySelectorAll(".add-to-cart")) {
    button.addEventListener("click", function () {
        const id = button.dataset.id;
        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        const existingDrink = cart.find(drink => drink.id === id);

        if (existingDrink) {
            existingDrink.quantity++;
        } else {
            cart.push({ id, name, price, quantity: 1 });
        }

        saveCart();
        cartStatus.textContent = `${name} added to cart.`;
    });
}

function changeQuantity(index, amount) {
    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    cartStatus.textContent = `Cart contains ${cartCount.textContent} drinks.`;

    const rows = cartItems.querySelectorAll(".cart-item");

    if (rows.length === 0) {
        document.getElementById("back-button").focus();
    } else {
        const row = rows[Math.min(index, rows.length - 1)];
        row.querySelector(amount > 0 ? ".increase" : ".decrease").focus();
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
        name.textContent = `${drink.name} - $${drink.price.toFixed(2)}`;

        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.className = "decrease";
        decrease.textContent = "-";
        decrease.setAttribute("aria-label", `Remove one ${drink.name}`);
        decrease.addEventListener("click", () => changeQuantity(i, -1));

        const quantity = document.createElement("span");
        quantity.textContent = `Qty: ${drink.quantity}`;

        const increase = document.createElement("button");
        increase.type = "button";
        increase.className = "increase";
        increase.textContent = "+";
        increase.setAttribute("aria-label", `Add one ${drink.name}`);
        increase.addEventListener("click", () => changeQuantity(i, 1));

        row.append(name, decrease, quantity, increase);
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
    } else if (section === cartSection) {
        document.getElementById("cart-title").focus();
    } else {
        document.getElementById("confirmation-title").focus();
    }
}

document.getElementById("cart-button").addEventListener("click", () => {
    showSection(cartSection);
});

document.getElementById("back-button").addEventListener("click", () => {
    showSection(menuSection);
});

document.getElementById("checkout-button").addEventListener("click", () => {
    if (cart.length === 0) return;

    cart = [];
    saveCart();
    showSection(confirmationSection);
});

document.getElementById("new-order-button").addEventListener("click", () => {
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

    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const isFilter = event.target.classList.contains("filter-button");
    const isDrink = event.target.classList.contains("add-to-cart");

    if (!isFilter && !isDrink) return;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    if (isFilter && ["ArrowUp", "ArrowDown"].includes(event.key)) return;

    const buttons = isFilter
        ? Array.from(filterButtons)
        : Array.from(document.querySelectorAll(".drink-card:not([hidden]) .add-to-cart"));

    const columns = isFilter ? 1 :
        getComputedStyle(document.querySelector(".drink-grid")).gridTemplateColumns.split(" ").length;

    let next = buttons.indexOf(event.target);

    if (event.key === "ArrowLeft") next--;
    if (event.key === "ArrowRight") next++;
    if (event.key === "ArrowUp") next -= columns;
    if (event.key === "ArrowDown") next += columns;

    if (buttons[next]) {
        event.preventDefault();
        buttons[next].focus();
    }
});

applySettings();
displayCart();