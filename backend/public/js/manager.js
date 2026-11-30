/* Manager table filtering */
const menuSearch = document.getElementById("manager-menu-search");
const menuRows = document.querySelectorAll("#manager-menu-table tbody tr");
const inventorySearch = document.getElementById("manager-inventory-search");
const inventoryRows = document.querySelectorAll("#inventory-table tbody tr");
const lowStockToggle = document.getElementById("low-stock-toggle");

function filterMenuTable() {
    const search = menuSearch.value.trim().toLowerCase();

    for (const row of menuRows) {
        row.hidden = !row.textContent.toLowerCase().includes(search);
    }
}

function filterInventoryTable() {
    const search = inventorySearch.value.trim().toLowerCase();

    for (const row of inventoryRows) {
        const matchesName = row.cells[0].textContent.toLowerCase().includes(search);
        const matchesStock = !lowStockToggle.checked || row.dataset.low === "true";

        row.hidden = !(matchesName && matchesStock);
    }
}

menuSearch.addEventListener("input", filterMenuTable);
inventorySearch.addEventListener("input", filterInventoryTable);
lowStockToggle.addEventListener("change", filterInventoryTable);

/* Menu management */
const menuDialog = document.getElementById("menu-dialog");
const menuForm = document.getElementById("menu-form");
const menuName = document.getElementById("menu-name");
const menuCategory = document.getElementById("menu-category");
const newCategory = document.getElementById("new-category");
const menuPrice = document.getElementById("menu-price");
const menuAvailable = document.getElementById("menu-available");
const menuStatus = document.getElementById("menu-status");
const saveMenu = document.getElementById("save-menu");
const recipeInputs = document.querySelectorAll(".recipe-amount");

let editingItemId = null;

function updateCategoryInput() {
    const creatingCategory = menuCategory.value === "__new__";

    newCategory.hidden = !creatingCategory;
    newCategory.required = creatingCategory;

    if (!creatingCategory) {
        newCategory.value = "";
    }
}

menuCategory.addEventListener("change", updateCategoryInput);

function openMenuDialog(item, recipe) {
    menuForm.reset();
    menuStatus.textContent = "";
    editingItemId = null;

    document.getElementById("menu-dialog-title").textContent = "Add Menu Item";

    if (item) {
        editingItemId = item.id;

        document.getElementById("menu-dialog-title").textContent = "Edit Menu Item";

        menuName.value = item.name;
        menuCategory.value = item.category || "";
        menuPrice.value = item.price;
        menuAvailable.checked = item.available;

        for (const ingredient of recipe) {
            const input = document.querySelector(
                `.recipe-amount[data-id="${ingredient.ingredient}"]`
            );

            if (input) {
                input.value = ingredient.amount;
            }
        }
    }

    updateCategoryInput();
    menuDialog.showModal();
}

document.getElementById("add-menu-item").addEventListener("click", function () {
    openMenuDialog(null, []);
});

for (const button of document.querySelectorAll(".edit-menu-item")) {
    button.addEventListener("click", function () {
        const item = JSON.parse(button.dataset.item);
        const recipe = JSON.parse(button.dataset.recipe);

        openMenuDialog(item, recipe);
    });
}

/* Remove menu items */
for (const button of document.querySelectorAll(".remove-menu-item")) {
    button.addEventListener("click", async function () {
        if (!confirm(`Remove ${button.dataset.name} from the menu?`)) {
            return;
        }

        button.disabled = true;

        try {
            const response = await fetch("/api/manager/menu/remove", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: Number(button.dataset.id)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            window.location.reload();
        } catch (error) {
            alert(error.message);
            button.disabled = false;
        }
    });
}

document.getElementById("cancel-menu").addEventListener("click", function () {
    menuDialog.close();
});

menuForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    let category = menuCategory.value;

    if (category === "__new__") {
        category = newCategory.value.trim();
    }

    if (category === "") {
        menuStatus.textContent = "Please enter a category.";
        return;
    }

    const ingredients = [];

    for (const input of recipeInputs) {
        const amount = Number(input.value);

        if (amount > 0) {
            ingredients.push({
                id: Number(input.dataset.id),
                amount: amount
            });
        }
    }

    if (ingredients.length === 0) {
        menuStatus.textContent = "Please include at least one ingredient.";
        return;
    }

    saveMenu.disabled = true;
    menuStatus.textContent = "Saving item...";

    try {
        const response = await fetch("/api/manager/menu", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: editingItemId,
                name: menuName.value,
                category: category,
                price: Number(menuPrice.value),
                available: menuAvailable.checked,
                ingredients: ingredients
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        window.location.reload();
    } catch (error) {
        menuStatus.textContent = error.message;
    } finally {
        saveMenu.disabled = false;
    }
});

/* Inventory restocking */
const restockDialog = document.getElementById("restock-dialog");
const restockForm = document.getElementById("restock-form");
const restockAmount = document.getElementById("restock-amount");
const restockStatus = document.getElementById("restock-status");
const saveRestock = document.getElementById("save-restock");

let restockId;

for (const button of document.querySelectorAll(".restock-button")) {
    button.addEventListener("click", function () {
        restockId = Number(button.dataset.id);
        restockForm.reset();
        restockStatus.textContent = "";

        document.getElementById("restock-title").textContent = "Restock " + button.dataset.name;
        document.getElementById("restock-label").textContent = "Amount to Add (" + button.dataset.unit + ")";

        restockDialog.showModal();
    });
}

document.getElementById("cancel-restock").addEventListener("click", function () {
    restockDialog.close();
});

restockForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    saveRestock.disabled = true;

    try {
        const response = await fetch("/api/manager/inventory", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: restockId,
                amount: Number(restockAmount.value)
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        window.location.reload();
    } catch (error) {
        restockStatus.textContent = error.message;
    } finally {
        saveRestock.disabled = false;
    }
});

/* Restock all ingredients */
const restockAll = document.getElementById("restock-all");

restockAll.addEventListener("click", async function () {
    if (!confirm("Restock all low-stock ingredients?")) {
        return;
    }

    restockAll.disabled = true;

    try {
        const response = await fetch("/api/manager/inventory/restock-all", {
            method: "POST"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        window.location.reload();
    } catch (error) {
        alert(error.message);
        restockAll.disabled = false;
    }
});