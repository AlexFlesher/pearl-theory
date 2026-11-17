// Search the manager menu table and filter the inventory table
const menuSearch = document.getElementById("manager-menu-search");
const menuRows = document.querySelectorAll("#manager-menu-table tbody tr");
const lowStockToggle = document.getElementById("low-stock-toggle");
const inventoryRows = document.querySelectorAll("#inventory-table tbody tr");

function filterMenuTable() {
    const search = menuSearch.value.trim().toLowerCase();
    for (const row of menuRows) {
        row.hidden = !row.textContent.toLowerCase().includes(search);
    }
}

function filterInventoryTable() {
    for (const row of inventoryRows) {
        row.hidden = lowStockToggle.checked && row.dataset.low !== "true";
    }
}

// Only run on the manager page
if (menuSearch && lowStockToggle) {
    menuSearch.addEventListener("input", filterMenuTable);
    lowStockToggle.addEventListener("change", filterInventoryTable);
}
