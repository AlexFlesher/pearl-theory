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