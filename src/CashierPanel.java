import java.awt.BorderLayout;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.GridLayout;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.swing.BorderFactory;
import javax.swing.DefaultListModel;
import javax.swing.JButton;
import javax.swing.JCheckBox;
import javax.swing.JLabel;
import javax.swing.JList;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTable;
import javax.swing.ListSelectionModel;
import javax.swing.table.DefaultTableModel;

/**
 * Lets cashiers select drinks, edit the current order, and submit orders.
 */
class CashierPanel extends JPanel {
    private final Models.Employee cashier;
    private final Map<String, List<Models.MenuItem>> menuByCategory = new LinkedHashMap<>();
    private final List<Models.CartLine> cartLines = new ArrayList<>();
    private final JPanel itemGrid = new JPanel(new GridLayout(0, 3, 10, 10));

    private final DefaultTableModel ticketModel = new DefaultTableModel(new Object[] {"Item", "Toppings", "Qty", "Price"}, 0) {
        /**
         * Checks whether a cell can be edited.
         *
         * @param rowIndex the row of the cell
         * @param columnIndex the column of the cell
         * @return true if the cell is in the quantity column
         */
        @Override
        public boolean isCellEditable(int rowIndex, int columnIndex) {
            return columnIndex == 2;
        }
    };

    private final JTable ticketTable = new JTable(ticketModel);
    private final JLabel totalLabel = new JLabel();

    /**
     * Creates the cashier screen and loads the menu.
     *
     * @param app the main application
     * @param cashier the employee using the cashier screen
     */
    CashierPanel(PosApp app, Models.Employee cashier) {
        super(new BorderLayout());
        this.cashier = cashier;
        add(app.header("Cashier: " + cashier.name()), BorderLayout.NORTH);

        try {
            for (Models.MenuItem menuItem : PosDao.availableMenuItems()) {
                if (!menuByCategory.containsKey(menuItem.category())) {
                    menuByCategory.put(menuItem.category(), new ArrayList<>());
                }
                menuByCategory.get(menuItem.category()).add(menuItem);
            }
        } catch (SQLException exception) {
            PosApp.showError(this, "Could not load the menu", exception);
        }

        add(buildCategories(), BorderLayout.WEST);
        itemGrid.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        JPanel gridHolder = new JPanel(new BorderLayout());
        gridHolder.add(itemGrid, BorderLayout.NORTH);
        add(new JScrollPane(gridHolder), BorderLayout.CENTER);
        add(buildTicket(), BorderLayout.EAST);
        refreshTicket();
    }

    /**
     * Creates the list of menu categories.
     *
     * @return a scroll pane containing the category list
     */
    private JScrollPane buildCategories() {
        DefaultListModel<String> categoryNames = new DefaultListModel<>();

        for (String category : menuByCategory.keySet()) {
            categoryNames.addElement(category);
        }

        JList<String> categoryList = new JList<>(categoryNames);
        categoryList.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        categoryList.setFont(categoryList.getFont().deriveFont(16f));
        categoryList.setFixedCellHeight(40);

        categoryList.addListSelectionListener(event -> {
            if (!event.getValueIsAdjusting() && categoryList.getSelectedValue() != null) {
                showCategory(categoryList.getSelectedValue());
            }
        });

        if (!categoryNames.isEmpty()) {
            categoryList.setSelectedIndex(0);
        }

        JScrollPane scrollPane = new JScrollPane(categoryList);
        scrollPane.setPreferredSize(new Dimension(180, 0));
        scrollPane.setBorder(BorderFactory.createTitledBorder("Category"));
        return scrollPane;
    }

    /**
     * Displays the drinks in the selected category.
     *
     * @param category the category to display
     */
    private void showCategory(String category) {
        itemGrid.removeAll();

        for (Models.MenuItem menuItem : menuByCategory.getOrDefault(category, List.of())) {
            JButton itemButton = new JButton("<html><center><b>" + menuItem.name() + "</b><br>$" + menuItem.price() + "</center></html>");

            itemButton.setPreferredSize(new Dimension(180, 90));
            itemButton.addActionListener(event -> addItem(menuItem));
            itemGrid.add(itemButton);
        }

        itemGrid.revalidate();
        itemGrid.repaint();
    }

    /**
     * Asks for available toppings and adds the drink to the current order.
     *
     * @param item the drink to add
     */
    private void addItem(Models.MenuItem item) {
        List<Models.Modifier> selectedModifiers = new ArrayList<>();

        try {
            List<Models.Modifier> modifierOptions = PosDao.modifiersFor(item.id());
            
            if (!modifierOptions.isEmpty()) {
                JPanel modifierPanel = new JPanel(new GridLayout(0, 1));
                modifierPanel.add(new JLabel("Toppings for " + item.name()));
                List<JCheckBox> modifierCheckboxes = new ArrayList<>();

                for (Models.Modifier modifier : modifierOptions) {
                    JCheckBox checkBox = new JCheckBox(modifier.name() + "  +$" + modifier.cost());
                    modifierCheckboxes.add(checkBox);
                    modifierPanel.add(checkBox);
                }

                int selectionResult = JOptionPane.showConfirmDialog(this, modifierPanel, "Toppings for " + item.name(), JOptionPane.OK_CANCEL_OPTION, JOptionPane.PLAIN_MESSAGE);

                if (selectionResult != JOptionPane.OK_OPTION) {
                    return;
                }

                for (int index = 0; index < modifierOptions.size(); index++) {
                    if (modifierCheckboxes.get(index).isSelected()) {
                        selectedModifiers.add(modifierOptions.get(index));
                    }
                }
            }

        } catch (SQLException exception) {
            PosApp.showError(this, "Could not load toppings", exception);
            return;
        }

        for (Models.CartLine cartLine : cartLines) {
            if (cartLine.sameAs(item, selectedModifiers)) {
                cartLine.quantity++;
                refreshTicket();
                return;
            }
        }

        cartLines.add(new Models.CartLine(item, selectedModifiers));
        refreshTicket();
    }

    /**
     * Creates the current order table and its buttons.
     *
     * @return the panel containing the current order
     */
    private JPanel buildTicket() {
        JPanel ticketPanel = new JPanel(new BorderLayout(0, 8));
        ticketPanel.setPreferredSize(new Dimension(420, 0));

        ticketPanel.setBorder(BorderFactory.createCompoundBorder(BorderFactory.createEmptyBorder(10, 0, 10, 10), BorderFactory.createTitledBorder("Current order")));

        ticketTable.setRowHeight(26);
        ticketTable.putClientProperty("terminateEditOnFocusLost", Boolean.TRUE);

        ticketModel.addTableModelListener(event -> {
            if (event.getType() == javax.swing.event.TableModelEvent.UPDATE && event.getColumn() == 2) {
                int rowIndex = event.getFirstRow();

                try {
                    int quantity = Integer.parseInt(ticketModel.getValueAt(rowIndex, 2).toString());

                    if (quantity > 0 && rowIndex < cartLines.size()) {
                        cartLines.get(rowIndex).quantity = quantity;
                        refreshTicket();
                    }
                } catch (NumberFormatException exception) {
                    refreshTicket();
                }
            }
        });

        ticketTable.getColumnModel().getColumn(0).setPreferredWidth(150);
        ticketTable.getColumnModel().getColumn(1).setPreferredWidth(140);
        ticketTable.getColumnModel().getColumn(2).setPreferredWidth(35);
        ticketPanel.add(new JScrollPane(ticketTable), BorderLayout.CENTER);

        JButton removeButton = new JButton("Remove selected");
        removeButton.addActionListener(event -> {
            int rowIndex = ticketTable.getSelectedRow();

            if (rowIndex >= 0) {
                cartLines.remove(rowIndex);
                refreshTicket();
            }
        });

        JButton clearButton = new JButton("Clear");
        clearButton.addActionListener(event -> {
            cartLines.clear();
            refreshTicket();
        });

        JButton submitButton = new JButton("Submit order");
        submitButton.setFont(submitButton.getFont().deriveFont(Font.BOLD, 16f));
        submitButton.addActionListener(event -> submit());
        totalLabel.setFont(totalLabel.getFont().deriveFont(Font.BOLD, 20f));

        JPanel editPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 6, 0));
        editPanel.add(removeButton);
        editPanel.add(clearButton);

        JPanel bottomPanel = new JPanel(new GridLayout(0, 1, 0, 8));
        bottomPanel.add(editPanel);
        bottomPanel.add(totalLabel);
        bottomPanel.add(submitButton);
        ticketPanel.add(bottomPanel, BorderLayout.SOUTH);
        return ticketPanel;
    }

    /**
     * Calculates the total price of the current order.
     *
     * @return the total price
     */
    private BigDecimal total() {
        BigDecimal total = BigDecimal.ZERO;

        for (Models.CartLine cartLine : cartLines) {
            total = total.add(cartLine.lineTotal());
        }

        return total;
    }

    /**
     * Updates the current order table and total price.
     */
    private void refreshTicket() {
        ticketModel.setRowCount(0);

        for (Models.CartLine cartLine : cartLines) {
            ticketModel.addRow(new Object[] {
                cartLine.item.name(),
                cartLine.modificationsText(),
                cartLine.quantity,
                "$" + cartLine.lineTotal()
            });
        }

        totalLabel.setText("Total: $" + total().setScale(2));
    }

    /**
     * Saves the current order and clears it after a successful submission.
     */
    private void submit() {
        if (cartLines.isEmpty()) {
            JOptionPane.showMessageDialog(this, "Add at least one drink first.");
            return;
        }

        try {
            BigDecimal orderTotal = total();
            int orderId = PosDao.submitOrder(cashier.id(), cartLines);
            cartLines.clear();
            refreshTicket();

            JOptionPane.showMessageDialog(this, "Order #" + orderId + " submitted. Total $" + orderTotal.setScale(2) + ".", "Order complete", JOptionPane.INFORMATION_MESSAGE);
        } catch (SQLException exception) {
            PosApp.showError(this, "Order was not saved", exception);
        }
    }
}