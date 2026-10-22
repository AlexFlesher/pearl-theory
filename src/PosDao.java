import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.time.LocalDate;

/**
 * Reads and updates database information for the application.
 */
final class PosDao {
    /**
     * Prevents creating objects of this class.
     */
    private PosDao() {}

    /**
     * Loads SQL text from an application resource or a file.
     *
     * @param filename the SQL file name
     * @return the SQL text
     * @throws SQLException if the SQL file cannot be read
     */
    private static String loadSql(String filename) throws SQLException {
        String resourcePath = "/queries/" + filename;

        try (InputStream input = PosDao.class.getResourceAsStream(resourcePath)) {
            if (input != null) {
                return new String(input.readAllBytes(), StandardCharsets.UTF_8);
            }

            Path path = Path.of(System.getProperty("pos.sql.dir", "queries"), filename);
            return Files.readString(path, StandardCharsets.UTF_8);
        } catch (IOException exception) {
            throw new SQLException("Unable to load SQL file: " + filename);
        }
    }

    /**
     * Checks whether a PIN matches an employee.
     *
     * @param employeeId the employee ID
     * @param pin the PIN to check
     * @return true if the employee and PIN match
     * @throws SQLException if the SQL file cannot be loaded or the database check fails
     */
    static boolean verifyEmployeePin(int employeeId, String pin) throws SQLException {
        String sql = loadSql("employee_login.sql");

        try (Connection connection = Database.connect();
            PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, employeeId);
            statement.setString(2, pin);

            try (ResultSet results = statement.executeQuery()) {
                return results.next();
            }
        }
    }

    /**
     * Gets the active employees.
     *
     * @return the list of active employees
     * @throws SQLException if the SQL file cannot be loaded or the employees cannot be read
     */
    static List<Models.Employee> activeEmployees() throws SQLException {
        String sql = loadSql("active_employees.sql");
        List<Models.Employee> employees = new ArrayList<>();
        Connection connection = Database.connect();
        Statement statement = connection.createStatement();
        ResultSet results = statement.executeQuery(sql);

        while (results.next()) {
            employees.add(new Models.Employee(results.getInt(1), results.getString(2), results.getString(3)));
        }

        connection.close();
        return employees;
    }

    /**
     * Gets the available menu items.
     *
     * @return the list of available menu items
     * @throws SQLException if the SQL file cannot be loaded or the menu items cannot be read
     */
    static List<Models.MenuItem> availableMenuItems() throws SQLException {
        String sql = loadSql("available_menu_items.sql");
        List<Models.MenuItem> menuItems = new ArrayList<>();
        Connection connection = Database.connect();
        Statement statement = connection.createStatement();
        ResultSet results = statement.executeQuery(sql);

        while (results.next()) {
            menuItems.add(new Models.MenuItem(
                    results.getInt(1),
                    results.getString(2),
                    results.getBigDecimal(3),
                    results.getString(4)));
        }

        connection.close();
        return menuItems;
    }

    /**
     * Gets the toppings available for a menu item.
     *
     * @param itemId the menu item ID
     * @return the list of available toppings
     * @throws SQLException if the SQL file cannot be loaded or the toppings cannot be read
     */
    static List<Models.Modifier> modifiersFor(int itemId) throws SQLException {
        String sql = loadSql("modifiers_for.sql");
        List<Models.Modifier> modifiers = new ArrayList<>();
        Connection connection = Database.connect();
        PreparedStatement statement = connection.prepareStatement(sql);
        statement.setInt(1, itemId);
        ResultSet results = statement.executeQuery();

        while (results.next()) {
            modifiers.add(new Models.Modifier(
                    results.getInt(1),
                    results.getString(2),
                    results.getBigDecimal(3)));
        }

        connection.close();
        return modifiers;
    }

    /**
     * Gets the available ingredients and their default amounts.
     *
     * @return the list of ingredients
     * @throws SQLException if the SQL file cannot be loaded or the ingredients cannot be read
     */
    static List<Models.Ingredient> availableIngredients() throws SQLException {
        String sql =
            loadSql("available_ingredients.sql");
        List<Models.Ingredient> ingredients = new ArrayList<>();

        try (Connection connection = Database.connect();
            Statement statement = connection.createStatement();
            ResultSet results = statement.executeQuery(sql)) {

            while (results.next()) {
                ingredients.add(new Models.Ingredient(
                    results.getInt("ingredientId"),
                    results.getString("ingredientName"),
                    results.getInt("defaultAmount")
                ));
            }
        }

        return ingredients;
    }

    /**
     * Saves an order and reduces inventory for its drinks and toppings.
     *
     * @param employeeId the ID of the employee submitting the order
     * @param cartLines the drinks, toppings, and quantities in the order
     * @return the saved order's ID
     * @throws SQLException if inventory is too low or the order cannot be saved
     */
    static int submitOrder(int employeeId, List<Models.CartLine> cartLines) throws SQLException {
        BigDecimal total = BigDecimal.ZERO;

        for (Models.CartLine cartLine : cartLines) {
            total = total.add(cartLine.lineTotal());
        }

        Connection connection = Database.connect();
        connection.setAutoCommit(false);

        try {
            Statement statement = connection.createStatement();
            statement.execute(loadSql("submit_order.sql"));
            int orderId = nextId(statement, loadSql("submit_order_2.sql"));
            int orderItemId = nextId(statement, loadSql("submit_order_3.sql"));
            PreparedStatement stockCheckStatement = connection.prepareStatement(
                    loadSql("submit_order_4.sql"));
            PreparedStatement modifierStockCheckStatement = connection.prepareStatement(
                    loadSql("submit_order_5.sql"));
            PreparedStatement orderStatement = connection.prepareStatement(
                    loadSql("submit_order_6.sql"));
            orderStatement.setInt(1, orderId);
            orderStatement.setBigDecimal(2, total);
            orderStatement.setInt(3, employeeId);
            orderStatement.executeUpdate();
            PreparedStatement itemStatement = connection.prepareStatement(
                    loadSql("submit_order_7.sql"));
            PreparedStatement stockStatement = connection.prepareStatement(
                    loadSql("submit_order_8.sql"));
            PreparedStatement modifierStockStatement = connection.prepareStatement(
                    loadSql("submit_order_9.sql"));

            for (Models.CartLine cartLine : cartLines) {
                stockCheckStatement.setInt(1, cartLine.item.id());
                stockCheckStatement.setInt(2, cartLine.quantity);
                ResultSet stockCheck = stockCheckStatement.executeQuery();
                stockCheck.next();

                if (stockCheck.getInt(1) > 0) {
                    throw new SQLException("Not enough inventory for " + cartLine.item.name());
                }

                for (Models.Modifier modifier : cartLine.modifiers) {
                    modifierStockCheckStatement.setInt(1, modifier.id());
                    modifierStockCheckStatement.setInt(2, cartLine.quantity);
                    ResultSet modifierStockCheck = modifierStockCheckStatement.executeQuery();
                    modifierStockCheck.next();

                    if (modifierStockCheck.getInt(1) > 0) {
                        throw new SQLException("Not enough inventory for " + modifier.name());
                    }
                }

                itemStatement.setInt(1, orderItemId);
                itemStatement.setInt(2, orderId);
                itemStatement.setInt(3, cartLine.item.id());
                itemStatement.setInt(4, cartLine.quantity);
                itemStatement.setBigDecimal(5, cartLine.unitPrice());
                itemStatement.setString(6, cartLine.modificationsText());
                itemStatement.executeUpdate();
                stockStatement.setInt(1, cartLine.quantity);
                stockStatement.setInt(2, cartLine.item.id());
                stockStatement.executeUpdate();

                for (Models.Modifier modifier : cartLine.modifiers) {
                    modifierStockStatement.setInt(1, cartLine.quantity);
                    modifierStockStatement.setInt(2, modifier.id());
                    modifierStockStatement.executeUpdate();
                }

                orderItemId++;
            }

            connection.commit();
            connection.close();
            return orderId;
        } catch (SQLException exception) {
            connection.rollback();
            connection.close();
            throw exception;
        }
    }

    /**
     * Runs a query to get the next ID.
     *
     * @param statement the statement used to run the query
     * @param sql the query that returns the next ID
     * @return the ID from the first result column
     * @throws SQLException if the query fails or the ID cannot be read
     */
    private static int nextId(Statement statement, String sql) throws SQLException {
        ResultSet results = statement.executeQuery(sql);
        results.next();
        return results.getInt(1);
    }

    /**
     * Gets inventory information, including low stock status.
     *
     * @return the inventory rows
     * @throws SQLException if the SQL file cannot be loaded or inventory cannot be read
     */
    static List<Object[]> inventory() throws SQLException {
        String sql = loadSql("inventory.sql");
        List<Object[]> inventoryRows = new ArrayList<>();
        Connection connection = Database.connect();
        Statement statement = connection.createStatement();
        ResultSet results = statement.executeQuery(sql);

        while (results.next()) {
            String status = "OK";

            if (results.getBoolean(6)) {
                status = "LOW";
            }

            inventoryRows.add(new Object[] {
                    results.getInt(1),
                    results.getString(2),
                    results.getBigDecimal(3),
                    results.getBigDecimal(4),
                    results.getString(5),
                    status
            });
        }

        connection.close();
        return inventoryRows;
    }

    /**
     * Gets employee information for the manager's table.
     *
     * @return the employee rows
     * @throws SQLException if the SQL file cannot be loaded or employees cannot be read
     */
    static List<Object[]> employee() throws SQLException {
        String sql = loadSql("employee.sql");
        List<Object[]> employeeRows = new ArrayList<>();
        Connection connection = Database.connect();
        Statement statement = connection.createStatement();
        ResultSet results = statement.executeQuery(sql);

        while (results.next()) {
            employeeRows.add(new Object[] {
                    results.getInt(1),
                    results.getString(2),
                    results.getString(3),
                    results.getString(4),
            });
        }

        connection.close();
        return employeeRows;
    }

    /**
     * Gets menu information, including stock status.
     *
     * @return the menu item rows
     * @throws SQLException if the SQL file cannot be loaded or menu items cannot be read
     */
    static List<Object[]> menu() throws SQLException {
        String sql = loadSql("menu.sql");
        List<Object[]> menuRows = new ArrayList<>();
        Connection connection = Database.connect();
        Statement statement = connection.createStatement();
        ResultSet results = statement.executeQuery(sql);

        while (results.next()) {
            String status = "Out Of Stock";

            if (results.getBoolean(5)) {
                status = "In Stock";
            }

            menuRows.add(new Object[] {
                    results.getInt(1),
                    results.getString(2),
                    results.getBigDecimal(3),
                    results.getString(4),
                    status
            });
        }

        connection.close();
        return menuRows;
    }

    /**
     * Adds an ingredient to inventory.
     *
     * @param name the ingredient's name
     * @param quantity the starting quantity on hand
     * @param reorderAmount the quantity at which more should be ordered
     * @param unitMeasure the unit used to measure the ingredient
     * @throws SQLException if the SQL files cannot be loaded or the ingredient cannot be added
     */
    static void addIngredient(String name, BigDecimal quantity, BigDecimal reorderAmount, String unitMeasure) throws SQLException {
        Connection connection = Database.connect();

        // Find next ingredient ID
        Statement idStatement = connection.createStatement();
        ResultSet idResults = idStatement.executeQuery(
            loadSql("add_ingredient.sql")
        );
        idResults.next();
        int nextIngredientId = idResults.getInt(1);

        // Insert ingredient
        String sql = loadSql("add_ingredient_2.sql");
        PreparedStatement statement = connection.prepareStatement(sql);
        statement.setInt(1, nextIngredientId);
        statement.setString(2, name);
        statement.setBigDecimal(3, quantity);
        statement.setBigDecimal(4, reorderAmount);
        statement.setString(5, unitMeasure);
        statement.executeUpdate();
        statement.close();
        idStatement.close();
        connection.close();
    }

    /**
     * Adds an employee with an Active status.
     *
     * @param name the employee's name
     * @param role the employee's role
     * @param pin the employee's sign-in PIN
     * @throws SQLException if the SQL files cannot be loaded or the employee cannot be added
     */
    static void addEmployee(String name, String role, String pin) throws SQLException {
        Connection connection = Database.connect();

        try {
            Statement idStatement = connection.createStatement();
            ResultSet idResults = idStatement.executeQuery(
                loadSql("add_employee.sql")
            );

            idResults.next();
            int nextEmployeeId = idResults.getInt(1);

            String sql = loadSql("add_employee_2.sql");
            PreparedStatement statement = connection.prepareStatement(sql);

            statement.setInt(1, nextEmployeeId);
            statement.setString(2, name);
            statement.setString(3, role);
            statement.setString(4, "Active");
            statement.setString(5, pin);

            statement.executeUpdate();

            statement.close();
            idResults.close();
            idStatement.close();
        } finally {
            connection.close();
        }
    }

    /**
     * Adds a menu item and the ingredients used to make it.
     *
     * @param name the menu item's name
     * @param price the menu item's price
     * @param category the menu item's category
     * @param ingredients the ingredients and the amount used of each
     * @throws SQLException if the SQL files cannot be loaded or the item or its ingredients cannot be saved
     */
    static void addMenuItem(String name, BigDecimal price, String category, Map<Models.Ingredient, Integer> ingredients) throws SQLException {
        Connection connection = Database.connect();

        // Find next menu ID
        Statement idStatement = connection.createStatement();
        ResultSet idResults = idStatement.executeQuery(
            loadSql("add_menu_item.sql")
        );

        idResults.next();
        int nextMenuId = idResults.getInt(1);

        // Insert menu
        String sql = loadSql("add_menu_item_2.sql");
        PreparedStatement statement = connection.prepareStatement(sql);
        statement.setInt(1, nextMenuId);
        statement.setString(2, name);
        statement.setBigDecimal(3, price);
        statement.setString(4, category);
        statement.setBoolean(5, true);
        statement.executeUpdate();
        String ingredientSql = loadSql("add_menu_item_3.sql");
        PreparedStatement ingredient_statement = connection.prepareStatement(ingredientSql);

        for (Map.Entry<Models.Ingredient, Integer> entry
        : ingredients.entrySet()) {
            Models.Ingredient ingredient = entry.getKey();
            Integer amount = entry.getValue();
            ingredient_statement.setInt(1, nextMenuId);
            ingredient_statement.setInt(2, ingredient.id());
            ingredient_statement.setInt(3, amount);
            ingredient_statement.addBatch();
        }

        ingredient_statement.executeBatch();
        statement.close();
        ingredient_statement.close();
        idStatement.close();
        connection.close();
    }

    /**
     * Deletes a menu item and its links if it has no order history.
     *
     * @param itemId the menu item ID
     * @return false if the item has order history, or true if the delete steps complete
     * @throws SQLException if the SQL files cannot be loaded or the delete steps fail
     */
    static boolean deleteMenuItem(int itemId) throws SQLException {
        Connection connection = Database.connect();
        connection.setAutoCommit(false);

        try {
            // Items with order history can't be deleted
            PreparedStatement orderCheckStatement = connection.prepareStatement(
                loadSql("delete_menu_item.sql")
            );

            orderCheckStatement.setInt(1, itemId);
            ResultSet orderCheck = orderCheckStatement.executeQuery();
            orderCheck.next();

            if (orderCheck.getInt(1) > 0) {
                connection.rollback();
                connection.close();
                return false;
            }

            // Remove the item's links, then the item
            String[] deletes = {
                loadSql("delete_menu_item_2.sql"),
                loadSql("delete_menu_item_3.sql"),
                loadSql("delete_menu_item_4.sql")
            };

            for (String sql : deletes) {
                PreparedStatement statement = connection.prepareStatement(sql);
                statement.setInt(1, itemId);
                statement.executeUpdate();
                statement.close();
            }

            connection.commit();
            connection.close();
            return true;
        } catch (SQLException exception) {
            connection.rollback();
            connection.close();
            throw exception;
        }
    }

    /**
     * Deletes an ingredient and its menu item links.
     *
     * @param ingredientId the ingredient ID
     * @throws SQLException if the SQL files cannot be loaded or the ingredient cannot be deleted
     */
    static void deleteIngredient(int ingredientId) throws SQLException {
        Connection connection = Database.connect();
        connection.setAutoCommit(false);

        try {
            // Remove the ingredient's links, then the ingredient
            String[] deletes = {
                loadSql("delete_ingredient.sql"),
                loadSql("delete_ingredient_2.sql")
            };

            for (String sql : deletes) {
                PreparedStatement statement = connection.prepareStatement(sql);
                statement.setInt(1, ingredientId);
                statement.executeUpdate();
                statement.close();
            }

            connection.commit();
            connection.close();
        } catch (SQLException exception) {
            connection.rollback();
            connection.close();
            throw exception;
        }
    }


    // Reports shown on the manager's Reports tab.
    static final String[] reportNames = {
        "Daily Sales", "Monthly Sales", "Most Popular Items", "Employee Sales", "Low Inventory"
    };

    private static final String[] reportFiles = {
        "daily_sales.sql",
        "monthly_sales.sql",
        "most_popular_items.sql",
        "employee_sales.sql",
        "low_inventory.sql",
        // October ingredient consumption from the menu-item recipes (modifiers excluded for now).
        "october_ingredient_consumption.sql",
        // Today's completed sales, one row per hour with activity.
        "hourly_sales.sql",
        // Completed sales per menu item inside a date window.
        "sales_by_item.sql"
    };

    // Report index of the Sales Report, which needs a start and end date like Product Usage.
    static final int SALES_BY_ITEM = 7;

    /**
     * Runs a report that does not need dates.
     *
     * @param reportIndex the index of the report to run
     * @return the column names followed by the report rows
     * @throws SQLException if the report needs dates, the SQL file cannot be loaded, or the query fails
     */
    static List<Object[]> runReport(int reportIndex) throws SQLException {
        return runReport(reportIndex, null, null);
    }

    /**
     * Runs one report. Product Usage (5) and the Sales Report ({@link #SALES_BY_ITEM}) only count
     * orders from startDate through endDate, both days included.
     *
     * @param reportIndex index into the report list
     * @param startDate first day of the window, required for dated reports
     * @param endDate last day of the window, required for dated reports
     * @return column names followed by the result rows
     * @throws SQLException if a dated report gets no dates or the query fails
     */
    static List<Object[]> runReport(int reportIndex, LocalDate startDate, LocalDate endDate) throws SQLException {
        boolean needsDates = reportIndex == 5 || reportIndex == SALES_BY_ITEM;

        if (needsDates && (startDate == null || endDate == null)) {
            throw new SQLException("Pick a start and end date for this report.");
        }

        String sql = loadSql(reportFiles[reportIndex]);
        List<Object[]> reportRows = new ArrayList<>();

        try (Connection connection = Database.connect();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            if (needsDates) {
                statement.setDate(1, java.sql.Date.valueOf(startDate));
                statement.setDate(2, java.sql.Date.valueOf(endDate.plusDays(1)));
            }

            try (ResultSet results = statement.executeQuery()) {
                ResultSetMetaData metaData = results.getMetaData();
                int columnCount = metaData.getColumnCount();
                Object[] columnNames = new Object[columnCount];

                for (int i = 0; i < columnCount; i++) {
                    columnNames[i] = metaData.getColumnLabel(i + 1);
                }

                reportRows.add(columnNames);

                while (results.next()) {
                    Object[] row = new Object[columnCount];

                    for (int i = 0; i < columnCount; i++) {
                        row[i] = results.getObject(i + 1);
                    }

                    reportRows.add(row);
                }
            }
        }

        return reportRows;
    }

    /**
     * Updates an ingredient's quantity on hand.
     *
     * @param ingredientId the ingredient ID
     * @param quantity the new quantity on hand
     * @throws SQLException if the SQL file cannot be loaded or the quantity cannot be updated
     */
    static void updateIngredientQuantity(int ingredientId, BigDecimal quantity) throws SQLException {
        Connection connection = Database.connect();
        PreparedStatement statement = connection.prepareStatement(
            loadSql("update_ingredient_quantity.sql")
        );

        statement.setBigDecimal(1, quantity);
        statement.setInt(2, ingredientId);
        statement.executeUpdate();
        statement.close();
        connection.close();
    }

    /**
     * Updates an employee's role.
     *
     * @param employeeId the employee ID
     * @param role the new role
     * @throws SQLException if the SQL file cannot be loaded or the role cannot be updated
     */
    static void updateEmployeeRole(int employeeId, String role) throws SQLException {
        Connection connection = Database.connect();
        PreparedStatement statement = connection.prepareStatement(
            loadSql("update_employee_role.sql")
        );

        statement.setString(1, role);
        statement.setInt(2, employeeId);
        statement.executeUpdate();
        statement.close();
        connection.close();
    }

    /**
     * Updates a menu item's price.
     *
     * @param itemId the menu item ID
     * @param price the new price
     * @throws SQLException if the SQL file cannot be loaded or the price cannot be updated
     */
    static void updateMenuPrice(int itemId, BigDecimal price) throws SQLException {
        Connection connection = Database.connect();
        PreparedStatement statement = connection.prepareStatement(
            loadSql("update_menu_price.sql")
        );

        statement.setBigDecimal(1, price);
        statement.setInt(2, itemId);
        statement.executeUpdate();
        statement.close();
        connection.close();
    }
}