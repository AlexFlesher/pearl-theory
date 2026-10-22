import java.io.FileInputStream;
import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Loads database settings and opens database connections.
 */
public final class Database {
    private static final Properties properties = new Properties();

    /**
     * Prevents creating objects of this class.
     */
    private Database() {}

    /**
     * Loads database settings from a properties file.
     *
     * @param filePath the path to the properties file
     * @throws IOException if the file cannot be opened or read
     */
    public static void load(String filePath) throws IOException {
        try (FileInputStream inputStream = new FileInputStream(filePath)) {
            properties.load(inputStream);
        }
    }

    /**
     * Opens a database connection using the loaded settings.
     *
     * @return the database connection
     * @throws SQLException if the connection cannot be opened
     */
    public static Connection connect() throws SQLException {
        return DriverManager.getConnection(
                properties.getProperty("db.url"),
                properties.getProperty("db.user"),
                properties.getProperty("db.password"));
    }
}