const kioskLevels = { None: 0, Light: 0.25, Less: 0.5, Regular: 1, Extra: 1.5 };
const kioskSupplies = ["bags", "cups", "lids", "napkins", "straws"];

function isSeasonal(category) {
    return String(category).trim().toLowerCase() === "seasonal";
}

function kioskBasePrice(price, category) {
    let cents = Math.round(Number(price) * 100);
    if (isSeasonal(category)) cents += 100;
    return cents / 100;
}

function isKioskIngredient(name) {
    return !kioskSupplies.includes(name.toLowerCase());
}

function kioskDefaultLevel(ingredient, recipeIds, temperature) {
    if (temperature === "Hot" && ingredient.name.toLowerCase() === "ice") return "None";
    if (recipeIds.includes(Number(ingredient.id))) return "Regular";
    return "None";
}

function kioskDetails(basePrice, category, recipeIds, ingredients, customization) {
    let cents = Math.round(Number(basePrice) * 100);
    let upgrade = 50;
    let large = 100;

    if (isSeasonal(category)) {
        upgrade = 75;
        large = 150;
    }

    if (customization.size === "Large") cents += large;

    const choices = [`${customization.size} Size`, `${customization.temperature} Temperature`];

    for (const ingredient of [...ingredients].sort((a, b) => Number(a.id) - Number(b.id))) {
        const included = recipeIds.includes(Number(ingredient.id));
        const defaultLevel = kioskDefaultLevel(ingredient, recipeIds, customization.temperature);
        const level = customization.ingredients[ingredient.id] || defaultLevel;

        if (level !== (included ? "Regular" : "None")) {
            choices.push(`${level} ${ingredient.name}`);
        }

        if ((!included && level !== "None") || (included && level === "Extra")) {
            cents += upgrade;
        }
    }

    return { price: cents / 100, choice: choices.join(", ") };
}

if (typeof module !== "undefined") {
    module.exports = { kioskLevels, isSeasonal, kioskBasePrice, isKioskIngredient, kioskDefaultLevel, kioskDetails };
}

/* Shared customization interface */
let customizeDialog;
let customizeForm;
let ingredientRows;
let kioskIngredients;
let selectedDrink;

if (typeof document !== "undefined") {
    customizeDialog = document.getElementById("customize-dialog");
    customizeForm = document.getElementById("customize-form");
    ingredientRows = Array.from(customizeForm.querySelectorAll(".kiosk-ingredient"));
    kioskIngredients = ingredientRows.map(row => ({
        id: Number(row.dataset.id),
        name: row.dataset.name
    }));

    customizeForm.addEventListener("change", updateCustomizationPrice);
    document.getElementById("close-customize").addEventListener("click", () => customizeDialog.close());

    customizeDialog.addEventListener("click", function (event) {
    const rect = customizeDialog.getBoundingClientRect();

    if (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom) {
            customizeDialog.close();
        }
    });
}

function recipeIds(button) {
    return button.dataset.recipe.split(",").filter(Boolean).map(Number);
}

function defaultCustomization() {
    return {
        size: "Regular",
        temperature: "Cold",
        ingredients: {}
    };
}

function getDrinkDetails(button, customization) {
    return kioskDetails(button.dataset.price, button.dataset.category, recipeIds(button), kioskIngredients, customization);
}

function readCustomization() {
    const customization = {
        size: customizeForm.elements.Size.value,
        temperature: customizeForm.elements.Temperature.value,
        ingredients: {}
    };

    for (const ingredient of kioskIngredients) {
        const level = customizeForm.elements[`ingredient-${ingredient.id}`].value;

        if (level !== kioskDefaultLevel(ingredient, recipeIds(selectedDrink), customization.temperature)) {
            customization.ingredients[ingredient.id] = level;
        }
    }

    return customization;
}

function updateCustomizationPrice() {
    const temperature = customizeForm.elements.Temperature.value;

    for (const row of ingredientRows) {
        if (row.dataset.name.toLowerCase() !== "ice") continue;

        for (const input of row.querySelectorAll("input")) {
            input.disabled = temperature === "Hot" && input.value !== "None";

            if (temperature === "Hot" && input.value === "None") {
                input.checked = true;
            }
        }
    }

    const details = getDrinkDetails(selectedDrink, readCustomization());
    document.getElementById("customize-price").textContent = `$${details.price.toFixed(2)}`;
}

function openDrinkCustomization(button, customization = defaultCustomization(), editing = false) {
    selectedDrink = button;
    document.getElementById("customize-title").textContent = button.dataset.name;

    const label = customizeForm.querySelector(".cart-text");
    label.textContent = "Add to Cart";

    if (button.classList.contains("cashier-drink")) {
        label.textContent = "Add to Order";
    }

    if (editing) {
        label.textContent = "Save Customizations";
    }

    const temperatureRow = document.getElementById("modifier-Temperature");

    temperatureRow.style.display = "";

    if (button.dataset.name.toLowerCase().includes("ice blended")) {
        customization.temperature = "Cold";
        temperatureRow.style.display = "none";
    }

    customizeForm.elements.Size.value = customization.size;
    customizeForm.elements.Temperature.value = customization.temperature;

    for (const ingredient of kioskIngredients) {
        const level = customization.ingredients[ingredient.id] ||
            kioskDefaultLevel(ingredient, recipeIds(button), customization.temperature);

        customizeForm.elements[`ingredient-${ingredient.id}`].value = level;
    }

    for (const row of ingredientRows) {
        if (row.dataset.name.toLowerCase() !== "ice") continue;

        row.hidden = false;

        if (button.dataset.name.toLowerCase().includes("ice blended")) {
            row.hidden = true;

            const ingredient = kioskIngredients.find(item => item.id === Number(row.dataset.id));

            customizeForm.elements[`ingredient-${ingredient.id}`].value =
                kioskDefaultLevel(ingredient, recipeIds(button), "Cold");
        }
    }

    const pricing = document.getElementById("kiosk-customization-pricing");
    pricing.textContent = "Large: +$1.00. Added or extra ingredients: +$0.50 each.";

    if (isSeasonal(button.dataset.category)) {
        pricing.textContent = "Large: +$1.50. Added or extra ingredients: +$0.75 each.";
    }

    updateCustomizationPrice();
    customizeDialog.showModal();
}