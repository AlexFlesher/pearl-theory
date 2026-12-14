/* Menu filtering */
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
        const displayedName = card.querySelector(".drink-name").textContent.toLowerCase();
        const matchesName = card.dataset.name.toLowerCase().includes(search) || displayedName.includes(search);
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

searchInput.form.addEventListener("submit", function (event) {
    event.preventDefault();
});

/* Quiz: Find Your Perfect Boba */
const quizDialog = document.getElementById("quiz-dialog");
const quizQuestions = [
    {
        title: "What kind of drink sounds best?",
        options: ["Creamy milk tea", "Refreshing fruit tea", "Icy blended drink"],
        words: [
            ["milk tea", "milk", "taro", "brown sugar"],
            ["fruit", "mango", "lychee", "peach", "passion", "strawberry"],
            ["blended", "smoothie", "slush"]
        ]
    },
    {
        title: "What flavors do you enjoy?",
        options: ["Tropical and fruity", "Rich and sweet", "Classic tea flavors"],
        words: [
            ["mango", "lychee", "peach", "pineapple", "passion", "strawberry"],
            ["brown sugar", "honey", "taro", "chocolate", "hokkaido", "caramel"],
            ["classic", "green tea", "black tea", "oolong", "jasmine"]
        ]
    },
    {
        title: "What are you in the mood for?",
        options: ["Light and refreshing", "Creamy and indulgent", "Bold and flavorful"],
        words: [
            ["fruit", "green tea", "lemon", "peach", "lychee", "mango"],
            ["milk", "taro", "brown sugar", "blended"],
            ["coffee", "matcha", "oolong", "black tea", "brown sugar"]
        ]
    }
];
let quizStep = 0;
let quizAnswers = [];

function showQuizQuestion() {
    const question = quizQuestions[quizStep];
    const options = document.getElementById("quiz-options");
    const next = document.getElementById("quiz-next");

    document.getElementById("quiz-progress").textContent = `Question ${quizStep + 1} of 3`;
    document.getElementById("quiz-question").textContent = question.title;
    document.getElementById("quiz-back").hidden = quizStep === 0;
    next.disabled = quizAnswers[quizStep] === undefined;
    next.textContent = "Next";

    if (quizStep === 2) {
        next.textContent = "See Results";
    }

    options.replaceChildren();

    for (let i = 0; i < question.options.length; i++) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "quiz-choice";
        button.textContent = question.options[i];
        button.setAttribute("aria-pressed", String(quizAnswers[quizStep] === i));

        button.addEventListener("click", function () {
            quizAnswers[quizStep] = i;
            next.disabled = false;

            for (const other of options.children) {
                other.setAttribute("aria-pressed", String(other === button));
            }
        });

        options.appendChild(button);
    }
}

function showQuizResults() {
    document.getElementById("quiz-questions").hidden = true;
    document.getElementById("quiz-results").hidden = false;

    const results = document.getElementById("quiz-matches");
    const matches = [];
    results.replaceChildren();

    for (const card of drinkCards) {
        const description = (card.dataset.category + " " + card.dataset.name).toLowerCase();
        let score = 0;
        const reasons = [];

        for (let i = 0; i < 3; i++) {
            const question = quizQuestions[i];

            for (const word of question.words[quizAnswers[i]]) {
                if (description.includes(word)) {
                    score += 3 - i;
                    reasons.push(question.options[quizAnswers[i]]);
                    break;
                }
            }
        }

        matches.push({ card, score, reasons });
    }

    matches.sort((a, b) => b.score - a.score);

    if (matches.length === 0) {
        results.textContent = "No drinks are available right now.";
    }

    for (const match of matches.slice(0, 3)) {
        const drinkButton = match.card;
        const entry = document.createElement("div");
        entry.className = "quiz-match";

        const name = document.createElement("h4");
        name.textContent = `${drinkButton.dataset.name} - $${Number(drinkButton.dataset.price).toFixed(2)}`;

        const explanation = document.createElement("p");
        explanation.textContent = match.reasons.join(" · ") || "Another drink to explore.";

        entry.append(name, explanation);
        results.appendChild(entry);
    }
    if (matches.length > 0) {
        playQuizSound();
    }
}

function startQuiz() {
    quizStep = 0;
    quizAnswers = [];
    document.getElementById("quiz-questions").hidden = false;
    document.getElementById("quiz-results").hidden = true;
    showQuizQuestion();
}

document.getElementById("quiz-button").addEventListener("click", function () {
    startQuiz();
    quizDialog.showModal();
});

document.getElementById("close-quiz").addEventListener("click", () => quizDialog.close());

document.getElementById("quiz-back").addEventListener("click", function () {
    if (quizStep > 0) {
        quizStep--;
        showQuizQuestion();
    }
});

document.getElementById("quiz-next").addEventListener("click", function () {
    if (quizAnswers[quizStep] === undefined) {
        return;
    }

    if (quizStep < 2) {
        quizStep++;
        showQuizQuestion();
    } else {
        showQuizResults();
    }
});

document.getElementById("quiz-restart").addEventListener("click", startQuiz);

/* Drink selection and customization */
const menuSection = document.querySelector(".menu-section");
const cartSection = document.getElementById("cart-section");
const confirmationSection = document.getElementById("confirmation-section");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartStatus = document.getElementById("cart-status");

let editingIndex = -1;
let cart = [];
let placingOrder = false;

try {
    cart = JSON.parse(localStorage.getItem("cart-v2")) || [];
    const menuButtons = new Map();

    for (const button of drinkCards) {
        menuButtons.set(button.dataset.id, button);
    }

    const restoredCart = [];

    for (const drink of cart) {
        if (!drink || !drink.customization ||
            !Number.isInteger(drink.quantity) || drink.quantity < 1) {
            continue;
        }

        const button = menuButtons.get(String(drink.id));

        if (!button) {
            continue;
        }

        drink.customization = waterCustomization(button, drink.customization);

        const details = getDrinkDetails(button, drink.customization);
        drink.name = button.dataset.name;
        drink.price = details.price;
        drink.choice = details.choice;
        restoredCart.push(drink);
    }

    cart = restoredCart;
    localStorage.setItem("cart-v2", JSON.stringify(cart));
} catch {
    cart = [];
}

function saveCart(updateCount = true) {
    localStorage.setItem("cart-v2", JSON.stringify(cart));
    displayCart(updateCount);
}

function showCartAddFeedback() {
    let count = 0;

    for (const drink of cart) {
        count += drink.quantity;
    }

    cartCount.textContent = count;
    playCartSound();

    if (document.documentElement.classList.contains("reduce-motion") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        typeof cartCount.animate !== "function") {
        return;
    }

    cartCount.animate([
        { transform: "scale(1)" },
        { transform: "scale(1.3)" },
        { transform: "scale(1)" }
    ], {
        duration: 300,
        easing: "ease-out"
    });
}

function animateDrinkToCart(button) {
    const image = button.querySelector(".drink-image");

    if (!image || image.hidden || !image.naturalWidth ||
        typeof image.animate !== "function" ||
        document.documentElement.classList.contains("reduce-motion") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        showCartAddFeedback();
        return;
    }

    const start = image.getBoundingClientRect();
    const end = cartCount.getBoundingClientRect();

    const startX = start.left + start.width / 2;
    const startY = start.top + start.height / 2;

    const endX = end.left + end.width / 2;
    const endY = end.top + end.height / 2;

    const flyingDrink = document.createElement("img");
    flyingDrink.src = image.src;
    flyingDrink.className = "cart-flying-drink";
    flyingDrink.alt = "";

    flyingDrink.style.left = startX - 40 + "px";
    flyingDrink.style.top = startY - 40 + "px";

    document.body.appendChild(flyingDrink);

    const animation = flyingDrink.animate([
        {
            transform: "translate(0, 0) scale(1)",
            opacity: 1
        },
        {
            transform: `translate(${endX - startX}px, ${endY - startY}px) scale(0.2)`,
            opacity: 0.3
        }
    ], {
        duration: 550,
        easing: "ease-in-out"
    });

    function finish() {
        flyingDrink.remove();
        showCartAddFeedback();
    }

    animation.finished.then(finish, finish);
}

function addDrink(button, customization = defaultCustomization()) {
    const id = button.dataset.id;
    const name = button.dataset.name;
    const { price, choice } = getDrinkDetails(button, customization);
    const existing = cart.find(drink => drink.id === id && drink.choice === choice);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ id, name, price, quantity: 1, choice, customization });
    }

    saveCart(false);
    animateDrinkToCart(button);
    cartStatus.textContent = `${name} added to cart.`;
}

function openCustomization(button, index) {
    editingIndex = index;

    let customization = defaultCustomization();

    if (index >= 0) {
        customization = cart[index].customization;
    }

    openDrinkCustomization(button, customization, index >= 0);
}

for (const card of drinkCards) {
    card.addEventListener("click", function () {
        openCustomization(card, -1);
    });
}

customizeDialog.addEventListener("close", function () {
    editingIndex = -1;
});

customizeForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const customization = readCustomization();
    const { price, choice } = getDrinkDetails(selectedDrink, customization);

    if (editingIndex >= 0) {
        cart[editingIndex].choice = choice;
        cart[editingIndex].price = price;
        cart[editingIndex].customization = customization;

        saveCart();
        cartStatus.textContent = `${cart[editingIndex].name} updated.`;
    } else {
        addDrink(selectedDrink, customization);
    }

    customizeDialog.close();
});

/* Cart and order navigation */
function changeQuantity(index, amount) {
    cart[index].quantity += amount;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();

    if (amount > 0) {
        showCartAddFeedback();
    }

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

function displayCart(updateCount = true) {
    cartItems.replaceChildren();
    let count = 0;

    for (let i = 0; i < cart.length; i++) {
        const drink = cart[i];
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
            const button = document.querySelector(`.drink-card[data-id="${drink.id}"]`);
            if (button) {
                openCustomization(button, i);
            }
        });

        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.className = "decrease";
        decrease.textContent = "−";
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

        row.append(name, edit, decrease, quantity, increase);
        cartItems.appendChild(row);
    }

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty.";
    }

    if (updateCount) {
        cartCount.textContent = count;
    }

    updateCheckoutButton();
    updateDiscountTotal();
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

document.getElementById("cart-button").addEventListener("click", () => showSection(cartSection));

document.getElementById("back-button").addEventListener("click", () => showSection(menuSection));

document.getElementById("new-order-button").addEventListener("click", () => showSection(menuSection));

/* Discounts and sales tax */
const discountInput = document.getElementById("discount-code");
let appliedDiscountCode = "";
let appliedDiscountPercent = 0;

let discountRequest = 0;
let checkingDiscount = false;

function updateCheckoutButton() {
    document.getElementById("checkout-button").disabled =
        placingOrder || checkingDiscount || cart.length === 0;
}

function updateDiscountTotal() {
    const preview = document.getElementById("discount-preview");
    let subtotalCents = 0;

    for (const drink of cart) {
        subtotalCents += Math.round(Number(drink.price) * 100) * drink.quantity;
    }

    let discountCents = 0;
    if (appliedDiscountPercent > 0 && cart.length > 0) {
        discountCents = Math.round(subtotalCents * appliedDiscountPercent / 100);
        document.getElementById("discount-percent").textContent = appliedDiscountPercent;
        document.getElementById("discount-savings").textContent = (discountCents / 100).toFixed(2);
        preview.hidden = false;
    } else {
        preview.hidden = true;
    }

    subtotalCents -= discountCents;
    const taxCents = Math.round(subtotalCents * 0.0825);
    const totalCents = subtotalCents + taxCents;

    document.getElementById("cart-total").textContent = (subtotalCents / 100).toFixed(2);
    document.getElementById("cart-tax").textContent = (taxCents / 100).toFixed(2);
    document.getElementById("cart-grand-total").textContent = (totalCents / 100).toFixed(2);
}

discountInput.addEventListener("input", function () {
    discountRequest++;
    checkingDiscount = false;
    appliedDiscountCode = "";
    appliedDiscountPercent = 0;

    document.getElementById("discount-message").textContent = "";
    updateDiscountTotal();
    updateCheckoutButton();
});

document.getElementById("apply-discount").addEventListener("click", async function () {
    const message = document.getElementById("discount-message");
    const code = discountInput.value.trim().toUpperCase();

    discountRequest++;
    const request = discountRequest;

    appliedDiscountCode = "";
    appliedDiscountPercent = 0;
    updateDiscountTotal();

    if (code === "") {
        checkingDiscount = false;
        message.textContent = "Enter your discount code first.";
        updateCheckoutButton();
        return;
    }

    checkingDiscount = true;
    message.textContent = "Checking discount...";
    updateCheckoutButton();

    try {
        const response = await fetch("/api/spin/status");
        const result = await response.json();

        if (request !== discountRequest) {
            return;
        }

        if (response.status === 401) {
            throw new Error("Sign in with Google to use your discount.");
        }

        if (!response.ok) {
            throw new Error(result.error || "Could not validate discount.");
        }

        if (result.canSpin || result.redeemed || result.code !== code) {
            message.textContent = "This code is invalid, expired, or already used.";
            return;
        }

        appliedDiscountCode = code;
        appliedDiscountPercent = Number(result.discount);
        discountInput.value = code;
        message.textContent = appliedDiscountPercent + "% discount applied!";
        updateDiscountTotal();
    } catch (error) {
        if (request === discountRequest) {
            message.textContent = error.message;
        }
    } finally {
        if (request === discountRequest) {
            checkingDiscount = false;
            updateCheckoutButton();
        }
    }
});

/* Checkout */
document.getElementById("checkout-button").addEventListener("click", async function () {
    if (placingOrder || checkingDiscount || cart.length === 0) {
        return;
    }

    placingOrder = true;
    const kioskShell = document.querySelector(".kiosk-shell");
    kioskShell.inert = true;

    const checkoutButton = document.getElementById("checkout-button");
    const orderError = document.getElementById("order-error");
    checkoutButton.disabled = true;
    checkoutButton.textContent = "Placing Order...";
    orderError.textContent = "";

    const items = cart.map(drink => ({
        id: Number(drink.id),
        quantity: drink.quantity,
        displayedPriceCents: Math.round(Number(drink.price) * 100),
        choice: "",
        customization: drink.customization
    }));

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items, discountCode: appliedDiscountCode })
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

        document.getElementById("confirmation-order-number").textContent = `Your order number is #${result.orderId}.`;
        document.getElementById("confirmation-total").textContent = "Final Total: $" + Number(result.totalPrice).toFixed(2);
        appliedDiscountCode = "";
        appliedDiscountPercent = 0;
        discountInput.value = "";
        document.getElementById("discount-message").textContent = "";
        cart = [];
        saveCart();
        kioskShell.inert = false;
        showSection(confirmationSection);
        cartStatus.textContent = `Order #${result.orderId} placed successfully.`;
        playOrderSound();
    } catch (error) {
        orderError.textContent = error.message;
    } finally {
        placingOrder = false;
        kioskShell.inert = false;
        checkoutButton.textContent = "Place Order";
        updateCheckoutButton();

        if (!cartSection.hidden) {
            checkoutButton.focus();
        }
    }
});

/* Daily Boba Spin */
const spinDialog = document.getElementById("spin-dialog");
const spinStatus = document.getElementById("spin-status");
const spinGame = document.getElementById("spin-game");
const spinLogin = document.getElementById("spin-login");
const spinResult = document.getElementById("spin-result");
const spinWheel = document.getElementById("spin-wheel");
let wheelRotation = 0;
const spinGo = document.getElementById("spin-go");
const spinCode = document.getElementById("spin-code");

async function checkDailySpin() {
    spinStatus.textContent = "Checking your daily spin...";
    spinGame.hidden = true;
    spinLogin.hidden = true;
    spinResult.hidden = true;
    spinGo.hidden = false;
    spinGo.disabled = false;

    try {
        const response = await fetch("/api/spin/status");
        const result = await response.json();
        if (response.status === 401) {
            spinStatus.textContent = "Sign in to play.";
            spinLogin.hidden = false;
            return;
        }
        if (!response.ok) {
            throw new Error(result.error || "Could not load your spin.");
        }

        if (result.canSpin) {
            spinStatus.textContent = "One spin per day. Good luck!";
            spinGame.hidden = false;
        } else {
            showSpinPrize(result.discount, result.code, result.redeemed);
        }
    } catch (error) {
        spinStatus.textContent = error.message;
    }
}

function showSpinPrize(discount, code, redeemed) {
    spinGame.hidden = true;
    spinResult.hidden = false;
    document.getElementById("spin-discount").textContent = "You won " + discount + "% off!";
    spinCode.value = code;
    spinCode.dataset.code = code;
    document.getElementById("spin-use").hidden = redeemed;

    if (redeemed) {
        spinStatus.textContent = "You've already used today's reward.";
    } else {
        spinStatus.textContent = "Your discount is ready to use!";
    }
}

document.getElementById("daily-spin-button").addEventListener("click", function () {
    spinDialog.showModal();
    checkDailySpin();
});

document.getElementById("close-spin").addEventListener("click", () => spinDialog.close());
spinDialog.addEventListener("close", stopWheelSound);

spinGo.addEventListener("click", async function () {
    spinGo.disabled = true;
    spinStatus.textContent = "Spinning...";

    try {
        const response = await fetch("/api/spin", { method: "POST" });
        const result = await response.json();
        if (response.status === 409) {
            await checkDailySpin();
            return;
        }
        if (!response.ok) {
            throw new Error(result.error || "Could not spin the wheel.");
        }

        const segments = [5, 10, 5, 15, 5, 20, 10, 50];
        const matching = [];
        for (let i = 0; i < segments.length; i++) {
            if (segments[i] === Number(result.discount)) {
                matching.push(i);
            }
        }

        const index = matching[Math.floor(Math.random() * matching.length)];
        const angle = index * 45 + 22.5;
        const rotation = Math.ceil(wheelRotation / 360) * 360 + 2160 - angle;
        wheelRotation = rotation;
        spinWheel.style.setProperty("--counter-rotation", -rotation + "deg");
        spinGo.hidden = true;

        const reduceMotion = document.documentElement.classList.contains("reduce-motion") ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (reduceMotion) {
            spinWheel.style.transform = "rotate(" + rotation + "deg)";
            playPrizeSound();
            showSpinPrize(result.discount, result.code, false);
        } else {
            spinWheel.addEventListener("transitionend", function finish(event) {
                if (event.propertyName !== "transform") {
                    return;
                }

                spinWheel.removeEventListener("transitionend", finish);
                stopWheelSound();

                setTimeout(function () {
                    if (spinDialog.open) {
                        playPrizeSound();
                    }

                    showSpinPrize(result.discount, result.code, false);
                }, 2000);
            });

            startWheelSound();
            spinWheel.style.transform = "rotate(" + rotation + "deg)";
        }
    } catch (error) {
        spinStatus.textContent = error.message;
        spinGo.disabled = false;
    }
});

document.getElementById("spin-use").addEventListener("click", function () {
    discountInput.value = spinCode.dataset.code;
    spinDialog.close();
    showSection(cartSection);
    document.getElementById("apply-discount").click();
});

document.getElementById("copy-spin-code").addEventListener("click", async function () {
    const code = spinCode.dataset.code;

    try {
        await navigator.clipboard.writeText(code);

        spinCode.value = "Discount code copied!";
    } catch {
        spinCode.value = "Could not copy code.";
    }

    setTimeout(function () {
        spinCode.value = code;
    }, 2000);
});

/* Accessibility settings */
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

/* Keyboard navigation for menu cards and filters */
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
    const isDrink = button.matches(".drink-card");

    if (!isFilter && !isDrink) {
        return;
    }

    if (isFilter && ["ArrowUp", "ArrowDown"].includes(event.key)) {
        return;
    }

    let buttons = Array.from(filterButtons);
    let columns = 1;
    if (!isFilter) {
        buttons = Array.from(document.querySelectorAll(".drink-card:not([hidden])"));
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

/* Initial page setup */
filterMenu();
applySettings();
displayCart();

/* Back to top button */
document.getElementById("back-to-top").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "instant" });

    const skipLink = document.getElementById("skip-menu");

    if (!skipLink.hidden) {
        skipLink.focus({ preventScroll: true });
    } else {
        accessibilityButton.focus({ preventScroll: true });
    }
});