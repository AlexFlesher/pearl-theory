import java.awt.BorderLayout;
import java.awt.CardLayout;
import java.awt.Component;
import java.awt.Dimension;
import java.awt.Font;
import java.awt.GridBagLayout;
import java.io.IOException;
import java.sql.SQLException;
import java.util.List;
import javax.swing.BorderFactory;
import javax.swing.Box;
import javax.swing.BoxLayout;
import javax.swing.JButton;
import javax.swing.JComboBox;
import javax.swing.JComponent;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JPasswordField;
import javax.swing.SwingUtilities;

/**
 * Runs the Sharetea POS application and manages its screens.
 */
public class PosApp extends JFrame {
    private final CardLayout cardLayout = new CardLayout();
    private final JPanel rootPanel = new JPanel(cardLayout);

    /**
     * Creates the application window and displays the login screen.
     */
    public PosApp() {
        super("Sharetea POS");
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setSize(1200, 760);
        setLocationRelativeTo(null);
        add(rootPanel);
        showLogin();
    }

    /**
     * Displays the login screen.
     */
    void showLogin() {
        rootPanel.removeAll();
        rootPanel.add(buildLogin(), "login");
        cardLayout.show(rootPanel, "login");
        rootPanel.revalidate();
        rootPanel.repaint();
    }

    /**
     * Opens the manager or cashier screen based on the employee's role.
     *
     * @param employee the employee who signed in
     */
    private void open(Models.Employee employee) {
        JPanel employeeView;

        if (employee.isManager()) {
            employeeView = new ManagerPanel(this, employee);
        } else {
            employeeView = new CashierPanel(this, employee);
        }

        rootPanel.add(employeeView, "view");
        cardLayout.show(rootPanel, "view");
    }

    /**
     * Creates the login screen with employee selection and PIN verification.
     *
     * @return the panel containing the login screen
     */
    private JPanel buildLogin() {
        JPanel outerPanel = new JPanel(new GridBagLayout());
        JPanel loginPanel = new JPanel();
        loginPanel.setLayout(new BoxLayout(loginPanel, BoxLayout.Y_AXIS));
        loginPanel.setBorder(BorderFactory.createEmptyBorder(30, 40, 30, 40));

        JLabel titleLabel = new JLabel("Sharetea");
        titleLabel.setFont(titleLabel.getFont().deriveFont(Font.BOLD, 32f));
        JLabel hintLabel = new JLabel("Choose your name to sign in");
        JComboBox<Models.Employee> employeeList = new JComboBox<>();
        employeeList.setMaximumSize(new Dimension(320, 36));
        JButton signInButton = new JButton("Sign in");

        try {
            List<Models.Employee> employees = PosDao.activeEmployees();

            for (Models.Employee employee : employees) {
                employeeList.addItem(employee);
            }
        } catch (SQLException exception) {
            showError(outerPanel, "Could not load employees", exception);
            signInButton.setEnabled(false);
        }

        signInButton.addActionListener(event -> {
            Models.Employee selectedEmployee =
                    (Models.Employee) employeeList.getSelectedItem();

            if (selectedEmployee != null) {
                JPasswordField pinField = new JPasswordField(10);

                int result = JOptionPane.showConfirmDialog(
                        this,
                        pinField,
                        "Enter PIN for " + selectedEmployee.name(),
                        JOptionPane.OK_CANCEL_OPTION,
                        JOptionPane.PLAIN_MESSAGE
                );

                if (result == JOptionPane.OK_OPTION) {
                    char[] pinChars = pinField.getPassword();
                    String pin = new String(pinChars);
                    java.util.Arrays.fill(pinChars, '\0');

                    if (!pin.matches("\\d{4}")) {
                        JOptionPane.showMessageDialog(
                                this,
                                "PIN must be exactly 4 digits."
                        );
                        return;
                    }

                    try {
                        if (PosDao.verifyEmployeePin(selectedEmployee.id(), pin)) {
                            open(selectedEmployee);
                        } else {
                            JOptionPane.showMessageDialog(
                                    this,
                                    "Incorrect PIN.",
                                    "Login Failed",
                                    JOptionPane.ERROR_MESSAGE
                            );
                        }
                    } catch (SQLException exception) {
                        showError(this, "Could not verify PIN", exception);
                    }
                }
            }
        });

        for (JComponent component : List.of(
                titleLabel, hintLabel, employeeList, signInButton)) {
            component.setAlignmentX(Component.CENTER_ALIGNMENT);
        }

        loginPanel.add(titleLabel);
        loginPanel.add(Box.createVerticalStrut(8));
        loginPanel.add(hintLabel);
        loginPanel.add(Box.createVerticalStrut(16));
        loginPanel.add(employeeList);
        loginPanel.add(Box.createVerticalStrut(16));
        loginPanel.add(signInButton);
        outerPanel.add(loginPanel);

        return outerPanel;
    }

    /**
     * Creates a header with a title and sign out button.
     *
     * @param text the title to display
     * @return the header panel
     */
    JPanel header(String text) {
        JPanel headerPanel = new JPanel(new BorderLayout());
        headerPanel.setBorder(BorderFactory.createEmptyBorder(10, 14, 10, 14));

        JLabel headerLabel = new JLabel(text);
        headerLabel.setFont(headerLabel.getFont().deriveFont(Font.BOLD, 18f));

        JButton signOutButton = new JButton("Sign out");
        signOutButton.addActionListener(event -> showLogin());

        headerPanel.add(headerLabel, BorderLayout.WEST);
        headerPanel.add(signOutButton, BorderLayout.EAST);

        return headerPanel;
    }

    /**
     * Displays an error message with details from an exception.
     *
     * @param parent the component used to position the message
     * @param message the error message to display
     * @param exception the exception containing the error details
     */
    static void showError(Component parent, String message, Exception exception) {
        JOptionPane.showMessageDialog(
                parent,
                message + ":\n" + exception.getMessage(),
                "Database error",
                JOptionPane.ERROR_MESSAGE
        );
    }

    /**
     * Loads the database settings and starts the application.
     *
     * @param args command-line arguments, with an optional database settings file path
     */
    public static void main(String[] args) {
        String configPath;

        if (args.length > 0) {
            configPath = args[0];
        } else {
            configPath = "db.properties";
        }

        try {
            Database.load(configPath);
        } catch (IOException exception) {
            System.err.println(
                    "Missing " + configPath +
                    ". Copy db.properties.example and fill it in."
            );
            System.exit(1);
        }

        SwingUtilities.invokeLater(() -> new PosApp().setVisible(true));
    }
}