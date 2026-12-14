const kioskLevels = { None: 0, Light: 0.25, Less: 0.5, Regular: 1, Extra: 1.5 };
const kioskSupplies = ["bags", "cups", "lids", "napkins", "straws"];

function isWater(name) {
    return [
        "water",
        "lemonade",
        "chocolate milk",
        "soft drink"
    ].includes(String(name).trim().toLowerCase());
}

function isSeasonal(category) {
    return String(category).trim().toLowerCase() === "seasonal";
}

function kioskBasePrice(price, category) {
    return Math.round(Number(price) * 100) / 100;
}

function isKioskIngredient(name) {
    return !kioskSupplies.includes(name.toLowerCase());
}

function kioskDefaultLevel(ingredient, recipeIds, temperature) {
    if (temperature === "Hot" && ingredient.name.toLowerCase() === "ice") return "None";
    if (recipeIds.includes(Number(ingredient.id))) return "Regular";
    return "None";
}

function kioskDetails(basePrice, category, recipeIds, ingredients, customization, name) {
    let cents = Math.round(Number(basePrice) * 100);
    let upgrade = 50;
    let large = 100;

    if (isSeasonal(category)) {
        upgrade = 75;
        large = 150;
    }

    if (customization.size === "Large") cents += large;

   const choices = [];

    if (!isWater(name)) {
        choices.push(`${customization.size} Size`, `${customization.temperature} Temperature`);
    }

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
    module.exports = { kioskLevels, isWater, isSeasonal, kioskBasePrice, isKioskIngredient, kioskDefaultLevel, kioskDetails };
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

function waterCustomization(button, customization) {
    if (!isWater(button.dataset.name)) return customization;

    const result = defaultCustomization();
    const ice = kioskIngredients.find(ingredient => ingredient.name.toLowerCase() === "ice");

    if (ice && customization.ingredients[ice.id]) {
        result.ingredients[ice.id] = customization.ingredients[ice.id];
    }

    return result;
}

function getDrinkDetails(button, customization) {
    return kioskDetails(button.dataset.price, button.dataset.category, recipeIds(button), kioskIngredients, customization, button.dataset.name);
}

function readCustomization() {
    const water = isWater(selectedDrink.dataset.name);
    const iceBlended = selectedDrink.dataset.category.toLowerCase() === "ice blended";
    const customization = defaultCustomization();

    if (!water) {
        customization.size = customizeForm.elements.Size.value;
    }

    if (!water && !iceBlended) {
        customization.temperature = customizeForm.elements.Temperature.value;
    }

    for (const ingredient of kioskIngredients) {
        const ice = ingredient.name.toLowerCase() === "ice";

        if ((water && !ice) || (iceBlended && ice)) continue;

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

    const water = isWater(button.dataset.name);
    const iceBlended = button.dataset.category.toLowerCase() === "ice blended";

    customizeDialog.classList.remove("water-only");

    document.getElementById("customize-title").textContent = button.dataset.name;

    const label = customizeForm.querySelector(".cart-text");
    label.textContent = "Add to Cart";

    if (button.classList.contains("cashier-drink")) {
        label.textContent = "Add to Order";
    }

    if (editing) {
        label.textContent = "Save Customizations";
    }

    const temperatureRow = customizeForm.querySelector('input[name="Temperature"]').closest(".modifier-row");
    const sizeRow = customizeForm.querySelector('input[name="Size"]').closest(".modifier-row");

    temperatureRow.hidden = water || iceBlended;
    sizeRow.hidden = water;

    customizeForm.elements.Size.value = customization.size;
    customizeForm.elements.Temperature.value = customization.temperature;

    if (water) {
        customizeForm.elements.Size.value = "Regular";
    }

    if (water || iceBlended) {
        customizeForm.elements.Temperature.value = "Cold";
    }

    for (const row of ingredientRows) {
        const ice = row.dataset.name.toLowerCase() === "ice";
        row.hidden = (water && !ice) || (iceBlended && ice);
    }

    for (const group of customizeForm.querySelectorAll(".kiosk-ingredient-group")) {
        const visibleRow = group.querySelector(".kiosk-ingredient:not([hidden])");

        group.hidden = !visibleRow;
        group.querySelector("summary").hidden = water;

        if (water && visibleRow) {
            group.open = true;
        }
    }

    for (const ingredient of kioskIngredients) {
        const level = customization.ingredients[ingredient.id] ||
            kioskDefaultLevel(ingredient, recipeIds(button), customizeForm.elements.Temperature.value);

        customizeForm.elements[`ingredient-${ingredient.id}`].value = level;
    }

    const pricing = document.getElementById("kiosk-customization-pricing");
    pricing.textContent = "Large: +$1.00. Added or extra ingredients: +$0.50 each.";

    if (isSeasonal(button.dataset.category)) {
        pricing.textContent = "Large: +$1.50. Added or extra ingredients: +$0.75 each.";
    }

    if (water) {
        pricing.textContent = "Extra ice: +$0.50.";
    }

    updateCustomizationPrice();
    customizeDialog.showModal();
}