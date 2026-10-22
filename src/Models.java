import java.math.BigDecimal;
import java.util.List;

/**
 * Stores data types shared by the application screens.
 */
final class Models {
    /**
     * Prevents creating objects of this class.
     */
    private Models() {}

    /**
     * Stores an employee's information.
     *
     * @param id the employee ID
     * @param name the employee's name
     * @param role the employee's role
     */
    record Employee(int id, String name, String role) {
        /**
         * Checks whether the employee is a manager.
         *
         * @return true if the employee's role is Manager
         */
        boolean isManager() {
            return role.equalsIgnoreCase("Manager");
        }

        /**
         * Gets the employee's name and role as text.
         *
         * @return the employee's name followed by their role in parentheses
         */
        @Override
        public String toString() {
            return name + " (" + role + ")";
        }
    }

    /**
     * Stores an ingredient's information.
     *
     * @param id the ingredient ID
     * @param name the ingredient's name
     * @param defaultAmount the default amount used in a menu item
     */
    record Ingredient(int id, String name, int defaultAmount) {
        /**
         * Gets the ingredient's name.
         *
         * @return the ingredient's name
         */
        @Override
        public String toString() {
            return name;
        }
    }

    /**
     * Stores a menu item's information.
     *
     * @param id the menu item ID
     * @param name the item's name
     * @param price the item's price
     * @param category the item's category
     */
    record MenuItem(int id, String name, BigDecimal price, String category) {}

    /**
     * Stores a topping's information.
     *
     * @param id the topping ID
     * @param name the topping's name
     * @param cost the topping's added cost
     */
    record Modifier(int id, String name, BigDecimal cost) {}

    /**
     * Stores a drink, its toppings, and its quantity in the current order.
     */
    static final class CartLine {
        final MenuItem item;
        final List<Modifier> modifiers;
        int quantity = 1;

        /**
         * Creates an order line with a starting quantity of one.
         *
         * @param item the drink to order
         * @param modifiers the selected toppings
         */
        CartLine(MenuItem item, List<Modifier> modifiers) {
            this.item = item;
            this.modifiers = modifiers;
        }

        /**
         * Calculates the price of one drink with its toppings.
         *
         * @return the price of one drink including toppings
         */
        BigDecimal unitPrice() {
            BigDecimal price = item.price();

            for (Modifier modifier : modifiers) {
                price = price.add(modifier.cost());
            }

            return price;
        }

        /**
         * Calculates the total price for this order line.
         *
         * @return the price including toppings multiplied by the quantity
         */
        BigDecimal lineTotal() {
            return unitPrice().multiply(BigDecimal.valueOf(quantity));
        }

        /**
         * Gets the selected topping names as text.
         *
         * @return the topping names separated by commas, or "None" if there are no toppings
         */
        String modificationsText() {
            if (modifiers.isEmpty()) {
                return "None";
            }

            String modifications = "";

            for (Models.Modifier modifier : modifiers) {
                if (!modifications.isEmpty()) {
                    modifications += ", ";
                }

                modifications += modifier.name();
            }

            return modifications;
        }

        /**
         * Checks whether another drink and its toppings match this order line.
         *
         * @param otherItem the drink to compare
         * @param otherModifiers the toppings to compare
         * @return true if the drink IDs and topping lists match
         */
        boolean sameAs(MenuItem otherItem, List<Modifier> otherModifiers) {
            return item.id() == otherItem.id() && modifiers.equals(otherModifiers);
        }
    }
}