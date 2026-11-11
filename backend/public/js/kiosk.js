// Filter the menu items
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

        if (!card.hidden) {
            visibleCount++;
        }
    }

    let drinkPlural = "";
    if (visibleCount !== 1) {
        drinkPlural = "s";
    }

    menuCount.textContent = `${visibleCount} drink${drinkPlural} available`;
    menuEmpty.hidden = visibleCount !== 0;
}

// Only run on pages that have the menu search controls
if (searchInput && menuCount && menuEmpty) {
    for (const button of filterButtons) {
        button.addEventListener("click", () => {
            selectedCategory = button.dataset.category;
            for (const otherButton of filterButtons) {
                otherButton.setAttribute("aria-pressed", String(otherButton === button));
            }

            filterMenu();
        });
    }

    searchInput.addEventListener("input", filterMenu);
    filterMenu();
}

// Shopping cart
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const menuSection = document.querySelector(".menu-section");
const cartSection = document.getElementById("cart-section");
const confirmationSection = document.getElementById("confirmation-section");

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCart();
}

// Add drinks to cart
const addButtons = document.querySelectorAll(".add-to-cart");

for (const button of addButtons) {
    button.addEventListener("click", function() {
        const id = button.dataset.id;
        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        // Check if the drink is already in the cart
        const existingDrink = cart.find(drink => drink.id === id);

        if (existingDrink) {
            existingDrink.quantity++;
        } else {
            cart.push({
                id: id,
                name: name,
                price: price,
                quantity: 1
            });
        }

        saveCart();
    });
}

// Display cart contents
function displayCart() {
    const cartItems = document.getElementById("cart-items");
    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    for (let i = 0; i < cart.length; i++) {
        const drink = cart[i];

        total += drink.price * drink.quantity;
        count += drink.quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

        const name = document.createElement("span");
        name.textContent = drink.name + " - $" + drink.price.toFixed(2);

        const decrease = document.createElement("button");
        decrease.textContent = "-";

        decrease.addEventListener("click", function() {
            drink.quantity--;

            if (drink.quantity === 0) {
                cart.splice(i, 1);
            }

            saveCart();
        });

        const quantity = document.createElement("span");
        quantity.textContent = drink.quantity;

        const increase = document.createElement("button");
        increase.textContent = "+";

        increase.addEventListener("click", function() {
            drink.quantity++;
            saveCart();
        });

        row.append(name, decrease, quantity, increase);
        cartItems.appendChild(row);
    }

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty.";
    }

    document.getElementById("cart-total").textContent = total.toFixed(2);
    document.getElementById("cart-count").textContent = count;
    document.getElementById("checkout-button").disabled = cart.length === 0;
}

// Open cart
document.getElementById("cart-button").addEventListener("click", function() {
    menuSection.hidden = true;
    confirmationSection.hidden = true;
    cartSection.hidden = false;
});

// Return to menu
document.getElementById("back-button").addEventListener("click", function() {
    cartSection.hidden = true;
    menuSection.hidden = false;
});

// Place order
document.getElementById("checkout-button").addEventListener("click", function() {
    if (cart.length === 0) {
        return;
    }

    cart = [];
    saveCart();

    cartSection.hidden = true;
    confirmationSection.hidden = false;
});

// Start a new order
document.getElementById("new-order-button").addEventListener("click", function() {
    confirmationSection.hidden = true;
    menuSection.hidden = false;
});

// Load saved cart when page opens
displayCart();

// Keyboard navigation between drinks
document.addEventListener("keydown", function(event) {
    const cards = Array.from(document.querySelectorAll(".drink-card"))
        .filter(card => !card.hidden);

    const current = cards.indexOf(document.activeElement);

    if (current === -1) {
        return;
    }

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        cards[(current + 1) % cards.length].focus();
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        cards[(current - 1 + cards.length) % cards.length].focus();
    }

    if (event.key === "Enter") {
        event.preventDefault();
        const button = cards[current].querySelector(".add-to-cart");

        if (button) {
            button.click();
        }
    }
});