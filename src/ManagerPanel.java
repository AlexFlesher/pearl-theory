import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Component;
import java.awt.FlowLayout;
import java.awt.Dimension;
import java.awt.GridLayout;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.List;
import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JCheckBox;
import javax.swing.JComboBox;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JPasswordField;
import javax.swing.JScrollPane;
import javax.swing.JTabbedPane;
import javax.swing.JTable;
import javax.swing.JTextField;
import javax.swing.table.DefaultTableCellRenderer;
import javax.swing.table.DefaultTableModel;
import javax.swing.DefaultCellEditor;
import java.util.ArrayList;
import javax.swing.DefaultListModel;
import javax.swing.JList;
import java.util.Map;
import java.util.LinkedHashMap;
import java.time.LocalDate;
import java.text.NumberFormat;
import java.util.Locale;
import java.time.format.DateTimeParseException;
import javax.swing.JPasswordField;

/**
 * Lets managers update inventory, employees, and menu items, and view reports.
 */
class ManagerPanel extends JPanel {
    private static final Color lowBackgroundColor = new Color(255, 225, 225);

    private final DefaultTableModel inventoryTableModel = new DefaultTableModel(new Object[] {"ID", "Ingredient", "On hand", "Reorder at", "Unit", "Status"}, 0) {
        /**
         * Checks whether an inventory cell can be edited.
         *
         * @param rowIndex the row of the cell
         * @param columnIndex the column of the cell
         * @return true if the cell is in the on hand column
         */
        @Override
        public boolean isCellEditable(int rowIndex, int columnIndex) {
            return columnIndex == 2;
        }

        /**
         * Gets the data type of a column.
         *
         * @param columnIndex the column to check
         * @return Integer for the ID column, or Object for other columns
         */
        @Override
        public Class<?> getColumnClass(int columnIndex) {
            if (columnIndex == 0) {
                return Integer.class;
            } else {
                return Object.class;
            }
        }
    };

    private final DefaultTableModel employeeTableModel = new DefaultTableModel(new Object[] {"ID", "Name", "Role", "Status"}, 0) {
        /**
         * Checks whether an employee cell can be edited.
         *
         * @param rowIndex the row of the cell
         * @param columnIndex the column of the cell
         * @return true if the cell is in the role column
         */
        @Override
        public boolean isCellEditable(int rowIndex, int columnIndex) {
            return columnIndex == 2;
        }

        /**
         * Gets the data type of a column.
         *
         * @param columnIndex the column to check
         * @return Integer for the ID column, or Object for other columns
         */
        @Override
        public Class<?> getColumnClass(int columnIndex) {
            if (columnIndex == 0) {
                return Integer.class;
            } else {
                return Object.class;
            }
        }
    };

    private final DefaultTableModel menuTableModel = new DefaultTableModel(new Object[] {"ID", "Name", "Price", "Category", "Availability"}, 0) {
        /**
         * Checks whether a menu cell can be edited.
         *
         * @param rowIndex the row of the cell
         * @param columnIndex the column of the cell
         * @return true if the cell is in the price column
         */
        @Override
        public boolean isCellEditable(int rowIndex, int columnIndex) {
            return columnIndex == 2;
        }

        /**
         * Gets the data type of a column.
         *
         * @param columnIndex the column to check
         * @return Integer for the ID column, or Object for other columns
         */
        @Override
        public Class<?> getColumnClass(int columnIndex) {
            if (columnIndex == 0) {
                return Integer.class;
            } else {
                return Object.class;
            }
        }
    };

    private final DefaultTableModel reportTableModel = new DefaultTableModel() {
        /**
         * Prevents editing report cells.
         *
         * @param rowIndex the row of the cell
         * @param columnIndex the column of the cell
         * @return false because report cells cannot be edited
         */
        @Override
        public boolean isCellEditable(int rowIndex, int columnIndex) {
            return false;
        }
    };

    private final DefaultTableModel usageTableModel = new DefaultTableModel() {
        /**
         * Prevents editing report cells.
         *
         * @param row the row of the cell
         * @param column the column of the cell
         * @return false because report cells cannot be edited
         */
        @Override
        public boolean isCellEditable(int row, int column) { return false; }
    };
    private final DefaultTableModel xReportTableModel = new DefaultTableModel() {
        /**
         * Prevents editing report cells.
         *
         * @param row the row of the cell
         * @param column the column of the cell
         * @return false because report cells cannot be edited
         */
        @Override
        public boolean isCellEditable(int row, int column) { return false; }
    };

    private final JCheckBox lowStockOnly = new JCheckBox("Show low stock only");
    private final JLabel summaryLabel = new JLabel();
    private final BarChartPanel usageChart = new BarChartPanel(usageTableModel, 0, 1, value -> String.valueOf(value.intValue()));

    private final JTextField usageStartDateField = new JTextField("2026-10-01", 10);
    private final JTextField usageEndDateField = new JTextField("2026-10-31", 10);

    // Sales Report: completed sales per menu item, last 30 days by default.
    private final DefaultTableModel salesTableModel = new DefaultTableModel() {
        /**
         * Prevents editing report cells.
         *
         * @param row the row of the cell
         * @param column the column of the cell
         * @return false because report cells cannot be edited
         */
        @Override
        public boolean isCellEditable(int row, int column) { return false; }

        /**
         * Gets the data type from the first value in a column.
         *
         * @param columnIndex the column to check
         * @return the value's data type, or Object if no value is available
         */
        @Override
        public Class<?> getColumnClass(int columnIndex) {
            if (getRowCount() > 0 && getValueAt(0, columnIndex) != null) {
                return getValueAt(0, columnIndex).getClass();
            }
            return Object.class;
        }
    };

    private final JTextField salesStartDateField = new JTextField(LocalDate.now().minusDays(30).toString(), 10);
    private final JTextField salesEndDateField = new JTextField(LocalDate.now().toString(), 10);
    private final JLabel salesSummaryLabel = new JLabel(" ");
    private final BarChartPanel salesChart = new BarChartPanel(salesTableModel, 0, 4,
            value -> NumberFormat.getCurrencyInstance(Locale.US).format(value));

    /**
     * Creates the manager screen and loads its tables.
     *
     * @param app the main application
     * @param manager the employee using the manager screen
     */
    ManagerPanel(PosApp app, Models.Employee manager) {
        super(new BorderLayout());

        JPanel topPanel = new JPanel(new BorderLayout());
        topPanel.add(app.header("Manager: " + manager.name()), BorderLayout.NORTH);

        add(topPanel, BorderLayout.NORTH);

        JTabbedPane tabs = new JTabbedPane();

        // Inventory
        JPanel inventoryPanel = new JPanel(new BorderLayout());

        JButton refreshButton = new JButton("Refresh");
        JButton ingredientAddButton = new JButton("Add Ingredient");
        JButton ingredientDeleteButton = new JButton("Delete Ingredient");
        refreshButton.addActionListener(event -> load());
        ingredientAddButton.addActionListener(event -> addIngredient());

        lowStockOnly.addActionListener(event -> load());

        JPanel toolsPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 4));

        JLabel titleLabel = new JLabel("Inventory");
        titleLabel.setFont(titleLabel.getFont().deriveFont(16f));

        toolsPanel.add(titleLabel);
        toolsPanel.add(refreshButton);
        toolsPanel.add(ingredientAddButton);
        toolsPanel.add(ingredientDeleteButton);
        toolsPanel.add(lowStockOnly);
        toolsPanel.add(summaryLabel);

        inventoryPanel.add(toolsPanel, BorderLayout.NORTH);

        JTable inventoryTable = new JTable(inventoryTableModel);
        ingredientDeleteButton.addActionListener(event -> deleteIngredient(inventoryTable));

        inventoryTable.setRowHeight(26);
        inventoryTable.setAutoCreateRowSorter(true);

        JScrollPane scrollPane = new JScrollPane(inventoryTable);

        inventoryPanel.add(scrollPane, BorderLayout.CENTER);

        inventoryTable.putClientProperty("terminateEditOnFocusLost", Boolean.TRUE);

        inventoryTableModel.addTableModelListener(event -> {
            if (event.getType() == javax.swing.event.TableModelEvent.UPDATE
                    && event.getColumn() == 2) {

                int rowIndex = event.getFirstRow();
                int ingredientId = (Integer) inventoryTableModel.getValueAt(rowIndex, 0);
                String quantityText = inventoryTableModel.getValueAt(rowIndex, 2).toString();

                try {
                    BigDecimal quantity = new BigDecimal(quantityText);

                    if (quantity.compareTo(BigDecimal.ZERO) <= 0) {
                        throw new NumberFormatException();
                    }

                    PosDao.updateIngredientQuantity(ingredientId, quantity);
                    load();

                } catch (NumberFormatException exception) {
                    JOptionPane.showMessageDialog(
                        this,
                        "On hand quantity must be a number greater than 0."
                    );
                    load();

                } catch (SQLException exception) {
                    PosApp.showError(this, "Could not update ingredient", exception);
                    load();
                }
            }
        });

        // Employees
        JPanel employeePanel = new JPanel(new BorderLayout());
        
        JPanel employeeToolsPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 4));

        JLabel employeeTitleLabel = new JLabel("Employees");
        employeeTitleLabel.setFont(employeeTitleLabel.getFont().deriveFont(16f));

        JButton employeeRefreshButton = new JButton("Refresh");
        JButton employeeAddButton = new JButton("Add Employee");
        employeeRefreshButton.addActionListener(event -> load());
        employeeAddButton.addActionListener(event -> addEmployee());

        employeeToolsPanel.add(employeeTitleLabel);
        employeeToolsPanel.add(employeeRefreshButton);
        employeeToolsPanel.add(employeeAddButton);

        employeePanel.add(employeeToolsPanel, BorderLayout.NORTH);

        JTable employeeTable = new JTable(employeeTableModel);

        String[] roles = {"Manager", "Cashier"};
        JComboBox<String> roleEditor = new JComboBox<>(roles);
        employeeTable.getColumnModel().getColumn(2).setCellEditor(new DefaultCellEditor(roleEditor));

        employeeTable.setRowHeight(26);
        employeeTable.setAutoCreateRowSorter(true);

        JScrollPane scrollEmpPane = new JScrollPane(employeeTable);

        employeePanel.add(scrollEmpPane, BorderLayout.CENTER);

        employeeTable.putClientProperty("terminateEditOnFocusLost", Boolean.TRUE);

        employeeTableModel.addTableModelListener(event -> {
            if (event.getType() == javax.swing.event.TableModelEvent.UPDATE
                    && event.getColumn() == 2) {

                int rowIndex = event.getFirstRow();
                int employeeId = (Integer) employeeTableModel.getValueAt(rowIndex, 0);
                String role = employeeTableModel.getValueAt(rowIndex, 2).toString();

                if (!role.equals("Manager") && !role.equals("Cashier")) {
                    JOptionPane.showMessageDialog(
                        this,
                        "Role must be either Manager or Cashier."
                    );
                    load();
                    return;
                }

                try {
                    PosDao.updateEmployeeRole(employeeId, role);
                    load();

                } catch (SQLException exception) {
                    PosApp.showError(this, "Could not update employee", exception);
                    load();
                }
            }
        });

        // Menu
        JPanel menuPanel = new JPanel(new BorderLayout());

        JPanel menuToolsPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 4));

        JLabel menuTitleLabel = new JLabel("Menu");
        menuTitleLabel.setFont(menuTitleLabel.getFont().deriveFont(16f));

        JButton menuRefreshButton = new JButton("Refresh");
        JButton menuAddButton = new JButton("Add Menu Item");
        JButton menuDeleteButton = new JButton("Delete Menu Item");
        menuRefreshButton.addActionListener(event -> load());
        menuAddButton.addActionListener(event -> addMenuItem());

        menuToolsPanel.add(menuTitleLabel);
        menuToolsPanel.add(menuRefreshButton);
        menuToolsPanel.add(menuAddButton);
        menuToolsPanel.add(menuDeleteButton);

        menuPanel.add(menuToolsPanel, BorderLayout.NORTH);

        JTable menuTable = new JTable(menuTableModel);
        menuDeleteButton.addActionListener(event -> deleteMenuItem(menuTable));

        menuTable.setRowHeight(26);
        menuTable.setAutoCreateRowSorter(true);

        JScrollPane scrollMenuPane = new JScrollPane(menuTable);

        menuPanel.add(scrollMenuPane, BorderLayout.CENTER);

        menuTable.putClientProperty("terminateEditOnFocusLost", Boolean.TRUE);

        menuTableModel.addTableModelListener(event -> {
            if (event.getType() == javax.swing.event.TableModelEvent.UPDATE
                    && event.getColumn() == 2) {

                int rowIndex = event.getFirstRow();
                int itemId = (Integer) menuTableModel.getValueAt(rowIndex, 0);
                String priceText = menuTableModel.getValueAt(rowIndex, 2).toString();

                try {
                    if (!priceText.matches("\\d+\\.\\d{2}")) {
                        throw new NumberFormatException();
                    }

                    BigDecimal price = new BigDecimal(priceText);

                    if (price.compareTo(BigDecimal.ZERO) <= 0) {
                        throw new NumberFormatException();
                    }

                    PosDao.updateMenuPrice(itemId, price);
                    load();

                } catch (NumberFormatException exception) {
                    JOptionPane.showMessageDialog(
                        this,
                        "Price must be greater than 0 and have exactly two decimal places."
                    );
                    load();

                } catch (SQLException exception) {
                    PosApp.showError(this, "Could not update menu price", exception);
                    load();
                }
            }
        });

        // Reports: existing reports plus two preliminary analysis views.
        JPanel reportsPanel = new JPanel(new BorderLayout());
        JTabbedPane reportTabs = new JTabbedPane();

        JPanel standardReports = new JPanel(new BorderLayout());
        JPanel reportToolsPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        JComboBox<String> reportBox = new JComboBox<>(PosDao.reportNames);
        JButton reportRunButton = new JButton("Run");
        reportRunButton.addActionListener(event -> runReport(reportBox.getSelectedIndex(), reportTableModel));
        reportToolsPanel.add(reportBox);
        reportToolsPanel.add(reportRunButton);
        standardReports.add(reportToolsPanel, BorderLayout.NORTH);
        standardReports.add(new JScrollPane(new JTable(reportTableModel)), BorderLayout.CENTER);
        reportTabs.addTab("Standard Reports", standardReports);

        JPanel productUsagePanel = new JPanel(new BorderLayout());

        JPanel usageDatePanel = new JPanel(new FlowLayout(FlowLayout.LEFT));

        JButton usageRunButton = new JButton("Run Report");
        usageRunButton.addActionListener(event -> runReport(5, usageTableModel));

        usageDatePanel.add(new JLabel("Start Date (YYYY-MM-DD):"));
        usageDatePanel.add(usageStartDateField);
        usageDatePanel.add(new JLabel("End Date (YYYY-MM-DD):"));
        usageDatePanel.add(usageEndDateField);
        usageDatePanel.add(usageRunButton);

        productUsagePanel.add(usageDatePanel, BorderLayout.NORTH);

        usageChart.setPreferredSize(new Dimension(0, 260));
        usageChart.setBorder(BorderFactory.createTitledBorder("Ingredient Usage"));

        productUsagePanel.add(usageChart, BorderLayout.CENTER);
        productUsagePanel.add(new JScrollPane(new JTable(usageTableModel)), BorderLayout.SOUTH);

        reportTabs.addTab("Product Usage", productUsagePanel);

        JPanel xReportPanel = new JPanel(new BorderLayout());
        xReportPanel.add(new JLabel("Current day sales grouped by hour (completed orders)"), BorderLayout.NORTH);
        xReportPanel.add(new JScrollPane(new JTable(xReportTableModel)), BorderLayout.CENTER);
        reportTabs.addTab("X-Report", xReportPanel);

        JPanel salesPanel = new JPanel(new BorderLayout());
        JPanel salesDatePanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        JButton salesRunButton = new JButton("Run Report");
        salesRunButton.addActionListener(event -> runReport(PosDao.SALES_BY_ITEM, salesTableModel));
        salesDatePanel.add(new JLabel("Start Date (YYYY-MM-DD):"));
        salesDatePanel.add(salesStartDateField);
        salesDatePanel.add(new JLabel("End Date (YYYY-MM-DD):"));
        salesDatePanel.add(salesEndDateField);
        salesDatePanel.add(salesRunButton);
        salesPanel.add(salesDatePanel, BorderLayout.NORTH);

        JTable salesTable = new JTable(salesTableModel);
        salesTable.setRowHeight(26);
        salesTable.setDefaultRenderer(BigDecimal.class, new DefaultTableCellRenderer() {
            /**
             * Displays a sales value as US currency.
             *
             * @param value the value to display, or null for blank text
             */
            @Override
            protected void setValue(Object value) {
                setHorizontalAlignment(RIGHT);
                setText(value == null ? "" : NumberFormat.getCurrencyInstance(Locale.US).format(value));
            }
        });

        salesChart.setPreferredSize(new Dimension(0, 260));
        salesChart.setBorder(BorderFactory.createTitledBorder("Top 8 items by revenue"));
        JPanel salesResultsPanel = new JPanel(new BorderLayout());
        salesResultsPanel.add(salesChart, BorderLayout.NORTH);
        salesResultsPanel.add(new JScrollPane(salesTable), BorderLayout.CENTER);
        salesPanel.add(salesResultsPanel, BorderLayout.CENTER);
        salesSummaryLabel.setBorder(BorderFactory.createEmptyBorder(6, 8, 6, 8));
        salesSummaryLabel.setFont(salesSummaryLabel.getFont().deriveFont(15f));
        salesPanel.add(salesSummaryLabel, BorderLayout.SOUTH);

        // Added last so the tab indexes the listener below relies on stay the same.
        reportTabs.addTab("Sales Report", salesPanel);

        reportTabs.addChangeListener(event -> {
            if (reportTabs.getSelectedIndex() == 1) {
                runReport(5, usageTableModel);
                usageChart.repaint();
            } else if (reportTabs.getSelectedIndex() == 2) {
                runReport(6, xReportTableModel);
            } else if (reportTabs.getSelectedIndex() == 3) {
                runReport(PosDao.SALES_BY_ITEM, salesTableModel);
            }
        });

        reportsPanel.add(reportTabs, BorderLayout.CENTER);

        tabs.addTab("Inventory", inventoryPanel);
        tabs.addTab("Employees", employeePanel);
        tabs.addTab("Menu", menuPanel);
        tabs.addTab("Reports", reportsPanel);
        add(tabs, BorderLayout.CENTER);

        load();
    }

    /**
     * Reloads inventory, employees, and menu items, and updates the low stock count.
     */
    private void load() {
        try {
            List<Object[]> inventoryRows = PosDao.inventory();
            List<Object[]> employeeRows = PosDao.employee();
            List<Object[]> menuRows = PosDao.menu();
            inventoryTableModel.setRowCount(0);
            employeeTableModel.setRowCount(0);
            menuTableModel.setRowCount(0);
            
            int lowStockCount = 0;

            for (Object[] row : inventoryRows) {
                boolean isLowStock = "LOW".equals(row[5]);

                if (isLowStock) {
                    lowStockCount++;
                }

                if (isLowStock || !lowStockOnly.isSelected()) {
                    inventoryTableModel.addRow(row);
                }
            }

            for (Object[] row : employeeRows) {
                employeeTableModel.addRow(row);
            }

            for (Object[] row : menuRows) {
                menuTableModel.addRow(row);
            }

            summaryLabel.setText(inventoryRows.size() + " ingredients, " + lowStockCount + " at or below reorder level");

        } catch (SQLException exception) {
            PosApp.showError(this, "Could not load inventory", exception);
        }
    }

    /**
     * Runs a report into a table. Product Usage and the Sales Report read their date window first
     * and stop with a message if it is invalid. The Sales Report also updates its totals and chart.
     *
     * @param reportIndex report to run, see {@link PosDao#runReport(int, LocalDate, LocalDate)}
     * @param tableModel table that receives the columns and rows
     * @return true if the report ran, false if the dates were invalid or the query failed
     */
    private boolean runReport(int reportIndex, DefaultTableModel tableModel) {
        try {
            List<Object[]> reportRows;

            if (reportIndex == 5 || reportIndex == PosDao.SALES_BY_ITEM) {
                LocalDate[] window;

                if (reportIndex == 5) {
                    window = readDateWindow(usageStartDateField, usageEndDateField);
                } else {
                    window = readDateWindow(salesStartDateField, salesEndDateField);
                }

                if (window == null) {
                    return false;
                }

                reportRows = PosDao.runReport(reportIndex, window[0], window[1]);

                if (reportIndex == PosDao.SALES_BY_ITEM) {
                    salesSummaryLabel.setText(summarizeSales(reportRows, window[0], window[1]));
                }
            } else {
                reportRows = PosDao.runReport(reportIndex);
            }
            
            tableModel.setRowCount(0);
            tableModel.setColumnIdentifiers(reportRows.get(0));
            for (int i = 1; i < reportRows.size(); i++) {
                tableModel.addRow(reportRows.get(i));
            }
            if (reportIndex == 5) {
                usageChart.repaint();
            } else if (reportIndex == PosDao.SALES_BY_ITEM) {
                salesChart.repaint();
            }
            return true;
        } catch (SQLException exception) {
            // Don't leave the previous window's rows on screen after a failed run.
            tableModel.setRowCount(0);
            if (reportIndex == PosDao.SALES_BY_ITEM) {
                salesSummaryLabel.setText("Could not load sales.");
                salesChart.repaint();
            }
            PosApp.showError(this, "Could not run report", exception);
            return false;
        }
    }

    /**
     * Reads a date window from two text fields, showing a message if it is invalid.
     *
     * @param startField field holding the start date
     * @param endField field holding the end date
     * @return start and end date, or null if the manager needs to fix the input
     */
    private LocalDate[] readDateWindow(JTextField startField, JTextField endField) {
        try {
            return parseWindow(startField.getText(), endField.getText());
        } catch (IllegalArgumentException exception) {
            JOptionPane.showMessageDialog(this, exception.getMessage());
            return null;
        }
    }

    /**
     * Parses a start and end date typed as YYYY-MM-DD. Kept free of Swing so checks/ can test it.
     *
     * @param startText start date text
     * @param endText end date text, may equal the start date
     * @return start and end date
     * @throws IllegalArgumentException with the message to show if a date is malformed or the
     *         end is before the start
     */
    static LocalDate[] parseWindow(String startText, String endText) {
        LocalDate startDate;
        LocalDate endDate;

        try {
            startDate = LocalDate.parse(startText.trim());
            endDate = LocalDate.parse(endText.trim());
        } catch (DateTimeParseException exception) {
            throw new IllegalArgumentException("Enter dates in YYYY-MM-DD format.");
        }

        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("End date must not be before start date.");
        }

        return new LocalDate[] {startDate, endDate};
    }

    /**
     * Builds the line under the Sales Report table from rows shaped like sales_by_item.sql.
     *
     * @param reportRows column names followed by one row per item
     * @param startDate first day of the window
     * @param endDate last day of the window
     * @return item, unit, and revenue totals, or a "No completed sales" message when empty
     */
    static String summarizeSales(List<Object[]> reportRows, LocalDate startDate, LocalDate endDate) {
        if (reportRows.size() <= 1) {
            return "No completed sales between " + startDate + " and " + endDate + ".";
        }

        List<Object> header = List.of(reportRows.get(0));
        int unitsColumn = header.indexOf("Units Sold");
        int revenueColumn = header.indexOf("Revenue");
        long units = 0;
        BigDecimal revenue = BigDecimal.ZERO;

        for (int i = 1; i < reportRows.size(); i++) {
            Object[] row = reportRows.get(i);
            units += ((Number) row[unitsColumn]).longValue();
            revenue = revenue.add((BigDecimal) row[revenueColumn]);
        }

        int items = reportRows.size() - 1;
        return items + (items == 1 ? " item, " : " items, ")
                + units + (units == 1 ? " unit, " : " units, ")
                + NumberFormat.getCurrencyInstance(Locale.US).format(revenue) + " revenue";
    }

    /**
     * Shows a form to add an employee with a name, role, and four-digit PIN.
     */
    private void addEmployee() {
        JTextField nameField = new JTextField();
        JPasswordField pinField = new JPasswordField();

        String[] roles = {"Cashier", "Manager"};
        JComboBox<String> roleBox = new JComboBox<>(roles);

        Object[] fields = {
            "Name:", nameField,
            "Role:", roleBox,
            "PIN:", pinField
        };

        int result = JOptionPane.showConfirmDialog(
            this,
            fields,
            "Add Employee",
            JOptionPane.OK_CANCEL_OPTION
        );

        if (result == JOptionPane.OK_OPTION) {
            String employeeName = nameField.getText().trim();
            String employeeRole = (String) roleBox.getSelectedItem();
            String pin = new String(pinField.getPassword());

            if (employeeName.isEmpty()) {
                JOptionPane.showMessageDialog(this, "Employee name cannot be empty.");
                return;
            }

            if (!pin.matches("\\d{4}")) {
                JOptionPane.showMessageDialog(this, "PIN must be exactly 4 digits.");
                return;
            }

            try {
                PosDao.addEmployee(employeeName, employeeRole, pin);
                load();
            } catch (SQLException exception) {
                PosApp.showError(this, "Could not add employee", exception);
            }
        }
    }

    /**
     * Shows a form to add a menu item and its ingredients.
     *
     * @throws NumberFormatException if the entered price is not a valid number
     */
    private void addMenuItem() {
        JTextField nameField = new JTextField();

        JTextField priceField = new JTextField();

        String[] category = {"Brewed Tea", "Fruit Tea", "Ice Blended", "Milk Tea", "Seasonal"};
        JComboBox<String> roleBox = new JComboBox<>(category);

        JComboBox<Models.Ingredient> ingredientBox =
        new JComboBox<>();

        DefaultListModel<Models.Ingredient> ingredientModel =
            new DefaultListModel<>();

        JList<Models.Ingredient> ingredientList = new JList<>(ingredientModel);

        // Stores each selected ingredient and its amount.
        Map<Models.Ingredient, Integer> selectedIngredients = new LinkedHashMap<>();

        // Load ingredients from the database.
        try {
            for (Models.Ingredient ingredient :
                    PosDao.availableIngredients()) {
                ingredientBox.addItem(ingredient);
            }
        } catch (SQLException exception) {
            PosApp.showError(
                this, "Could not load ingredients", exception
            );
            return;
        }

        JButton addIngredientButton = new JButton("Add Ingredient");
        JButton removeIngredientButton = new JButton("Remove Selected");

        // Add the selected dropdown item to the ingredients box.
        addIngredientButton.addActionListener(event -> {
            Models.Ingredient ingredient =
                    (Models.Ingredient) ingredientBox.getSelectedItem();

            if (ingredient == null) {
                return;
            }

            // Prevent duplicate ingredients.
            if (selectedIngredients.containsKey(ingredient)) {
                JOptionPane.showMessageDialog(
                        this,
                        "This ingredient has already been added."
                );
                return;
            }

            // Pre-fill the amount with the ingredient's default.
            int defaultAmount = ingredient.defaultAmount();
            String amountInput = JOptionPane.showInputDialog( this,
                "Amount of " + ingredient.name() + " used: (blank for default)");

            // Cancel means don't add the ingredient.
            if (amountInput == null) {
                return;
            }

            try {
                int amount = amountInput.trim().isEmpty()
                            ? defaultAmount
                            : Integer.parseInt(amountInput.trim());

                if (amount <= 0) {
                    JOptionPane.showMessageDialog(
                            this,
                            "Amount must be greater than zero."
                    );
                    return;
                }

                selectedIngredients.put(ingredient, amount);
                ingredientModel.addElement(ingredient);

            } catch (NumberFormatException exception) {
                JOptionPane.showMessageDialog(
                        this,
                        "Please enter a valid whole-number amount."
                );
            }
        });

        // Remove an ingredient from the list.
        removeIngredientButton.addActionListener(event -> {
            int index = ingredientList.getSelectedIndex();

            if (index >= 0) {
                Models.Ingredient ingredient = ingredientModel.get(index);

                selectedIngredients.remove(ingredient);
                ingredientModel.remove(index);
            }
        });

        JPanel ingredientPanel = new JPanel(new BorderLayout(5, 5));

        JPanel ingredientControls = new JPanel(new BorderLayout(5, 5));
        ingredientControls.add(ingredientBox, BorderLayout.CENTER);
        ingredientControls.add(
            addIngredientButton, BorderLayout.EAST
        );

        ingredientPanel.add(
            ingredientControls, BorderLayout.NORTH
        );
        ingredientPanel.add(
            new JScrollPane(ingredientList), BorderLayout.CENTER
        );
        ingredientPanel.add(
            removeIngredientButton, BorderLayout.SOUTH
        );

        ingredientPanel.setPreferredSize(new Dimension(350, 150));

        Object[] fields = {
            "Name:", nameField,
            "Price:", priceField,
            "Category:", roleBox,
            "Ingredients:", ingredientPanel
        };

        int result = JOptionPane.showConfirmDialog(
            this,
            fields,
            "Add Menu Item",
            JOptionPane.OK_CANCEL_OPTION
        );

        if (result == JOptionPane.OK_OPTION) {
            String menuName = nameField.getText();
            BigDecimal price = new BigDecimal(priceField.getText());
            String menuCategory = (String) roleBox.getSelectedItem();

            try {
                PosDao.addMenuItem(menuName, price, menuCategory, selectedIngredients);
                load();
            } catch (SQLException exception) {
                PosApp.showError(this, "Could not add Item", exception);
            }
        }
    }

    /**
     * Asks for confirmation and tries to delete the selected menu item.
     *
     * @param menuTable the table containing the selected menu item
     */
    private void deleteMenuItem(JTable menuTable) {
        int selectedRow = menuTable.getSelectedRow();

        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "Select a menu item to delete.");
            return;
        }

        int rowIndex = menuTable.convertRowIndexToModel(selectedRow);
        int itemId = (Integer) menuTableModel.getValueAt(rowIndex, 0);
        String itemName = menuTableModel.getValueAt(rowIndex, 1).toString();

        int result = JOptionPane.showConfirmDialog(
            this,
            "Delete " + itemName + "?",
            "Delete Menu Item",
            JOptionPane.YES_NO_OPTION
        );

        if (result == JOptionPane.YES_OPTION) {
            try {
                if (!PosDao.deleteMenuItem(itemId)) {
                    JOptionPane.showMessageDialog(
                        this,
                        "This item has order history, so it can't be deleted."
                    );
                }
                load();
            } catch (SQLException exception) {
                PosApp.showError(this, "Could not delete item", exception);
            }
        }
    }

    /**
     * Shows a form to add an ingredient to inventory.
     *
     * @throws NumberFormatException if the quantity or reorder amount is not a valid number
     */
    private void addIngredient() {
        JTextField nameField = new JTextField();
        JTextField quantityField = new JTextField();
        JTextField reorderField = new JTextField();
        JTextField unitMeasureField = new JTextField();



        Object[] fields = {
            "Name:", nameField,
            "Quantity:", quantityField,
            "Reorder Amount:", reorderField,
            "Unit Of Measurement:", unitMeasureField,
        };

        int result = JOptionPane.showConfirmDialog(
            this,
            fields,
            "Add Ingredient",
            JOptionPane.OK_CANCEL_OPTION
        );

        if (result == JOptionPane.OK_OPTION) {
            String ingredientName = nameField.getText();
            BigDecimal quantity = new BigDecimal(quantityField.getText());
            BigDecimal reorderAmount = new BigDecimal(reorderField.getText());
            String unitMeasure = unitMeasureField.getText();

            try {
                PosDao.addIngredient(ingredientName, quantity, reorderAmount, unitMeasure);
                load();
            } catch (SQLException exception) {
                PosApp.showError(this, "Could not add Item", exception);
            }
        }
    }

    /**
     * Asks for confirmation and deletes the selected ingredient.
     *
     * @param inventoryTable the table containing the selected ingredient
     */
    private void deleteIngredient(JTable inventoryTable) {
        int selectedRow = inventoryTable.getSelectedRow();

        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "Select an ingredient to delete.");
            return;
        }

        int rowIndex = inventoryTable.convertRowIndexToModel(selectedRow);
        int ingredientId = (Integer) inventoryTableModel.getValueAt(rowIndex, 0);
        String ingredientName = inventoryTableModel.getValueAt(rowIndex, 1).toString();

        int result = JOptionPane.showConfirmDialog(
            this,
            "Delete " + ingredientName + "? It will be removed from every menu item that uses it.",
            "Delete Ingredient",
            JOptionPane.YES_NO_OPTION
        );

        if (result == JOptionPane.YES_OPTION) {
            try {
                PosDao.deleteIngredient(ingredientId);
                load();
            } catch (SQLException exception) {
                PosApp.showError(this, "Could not delete ingredient", exception);
            }
        }
    }
}