import java.math.BigDecimal;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;

/**
 * Checks sales report dates, totals, and error messages.
 */
public class SalesReportCheck {
    /**
     * Runs the sales report checks.
     *
     * @param args command-line arguments, which are not used
     * @throws AssertionError if a check fails and assertions are enabled
     */
    public static void main(String[] args) {
        LocalDate start = LocalDate.parse("2026-10-01");
        LocalDate end = LocalDate.parse("2026-10-31");

        LocalDate[] window = ManagerPanel.parseWindow(" 2026-10-14 ", "2026-10-14");
        assert window[0].equals(window[1]) : "single-day window should be allowed";

        expectRejected("2026-13-01", "2026-10-31", "Enter dates in YYYY-MM-DD format.");
        expectRejected("10/01/2026", "2026-10-31", "Enter dates in YYYY-MM-DD format.");
        expectRejected("2026-10-31", "2026-10-01", "End date must not be before start date.");

        Object[] header = {"Item", "Category", "Units Sold", "Orders", "Revenue"};
        String empty = ManagerPanel.summarizeSales(List.<Object[]>of(header), start, end);
        assert empty.equals("No completed sales between 2026-10-01 and 2026-10-31.") : empty;

        List<Object[]> rows = List.of(
                header,
                new Object[] {"Classic Black Tea", "Brewed Tea", 3L, 2L, new BigDecimal("1.10")},
                new Object[] {"Taro Milk Tea", "Milk Tea", 2L, 2L, new BigDecimal("2.20")});
        String totals = ManagerPanel.summarizeSales(rows, start, end);
        assert totals.equals("2 items, 5 units, $3.30 revenue") : totals;

        List<Object[]> oneRow = List.of(header, new Object[] {"Taro Milk Tea", "Milk Tea", 1L, 1L, new BigDecimal("1234.5")});
        String single = ManagerPanel.summarizeSales(oneRow, start, end);
        assert single.equals("1 item, 1 unit, $1,234.50 revenue") : single;

        try {
            PosDao.runReport(PosDao.SALES_BY_ITEM, null, null);
            assert false : "runReport should refuse a dated report without dates";
        } catch (SQLException exception) {
            assert exception.getMessage().startsWith("Pick a start and end date") : exception.getMessage();
        }

        System.out.println("SalesReportCheck passed");
    }

    /**
     * Checks that invalid dates produce the expected error message.
     *
     * @param startText the start date to check
     * @param endText the end date to check
     * @param message the expected error message
     * @throws AssertionError if a check fails and assertions are enabled
     */
    private static void expectRejected(String startText, String endText, String message) {
        try {
            ManagerPanel.parseWindow(startText, endText);
            assert false : "expected " + startText + " to " + endText + " to be rejected";
        } catch (IllegalArgumentException exception) {
            assert exception.getMessage().equals(message) : exception.getMessage();
        }
    }
}
