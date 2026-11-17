
document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("menu-search");
    const filterButtons = document.querySelectorAll(".filter-button");
    const drinkCards = document.querySelectorAll(".drink-card");
    const menuCount = document.getElementById("menu-count");
    const menuEmpty = document.getElementById("menu-empty");

    let selectedCategory = "All";

    function filterMenu() {
        const search = searchInput.value.toLowerCase().trim();
        let count = 0;

        drinkCards.forEach(card => {
            const name = card.dataset.name || "";
            const category = card.dataset.category || "";

            const matchesCategory =
                selectedCategory === "All" ||
                category === selectedCategory;

            const matchesSearch =
                name.toLowerCase().includes(search);

            const visible = matchesCategory && matchesSearch;

            card.hidden = !visible;
            card.style.display = visible ? "" : "none";

            if (visible) {
                count++;
            }
        });

        menuCount.textContent =
            `${count} drink${count === 1 ? "" : "s"} available`;

        menuEmpty.hidden = count !== 0;
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedCategory = button.dataset.category;

            filterButtons.forEach(other => {
                other.setAttribute(
                    "aria-pressed",
                    String(other === button)
                );
            });

            filterMenu();
        });
    });

    searchInput.addEventListener("input", filterMenu);

    filterMenu();
});
