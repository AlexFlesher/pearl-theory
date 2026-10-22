import java.awt.Color;
import java.awt.FontMetrics;
import java.awt.Graphics;
import java.util.function.Function;
import javax.swing.JPanel;
import javax.swing.table.TableModel;

/**
 * Horizontal bar chart of the first rows of a report table. Reports are sorted largest first,
 * so the first rows are the top ones.
 *
 * @author Angel (advegaf)
 */
class BarChartPanel extends JPanel {
    private static final int MAX_BARS = 8;
    private final TableModel model;
    private final int labelColumn;
    private final int valueColumn;
    private final Function<Number, String> formatter;

    /**
     * Creates a chart that redraws from the table model every time it paints.
     *
     * @param model table holding the report rows
     * @param labelColumn column with the bar names
     * @param valueColumn column with the numbers to chart
     * @param formatter turns a value into the text shown at the end of its bar
     */
    BarChartPanel(TableModel model, int labelColumn, int valueColumn, Function<Number, String> formatter) {
        this.model = model;
        this.labelColumn = labelColumn;
        this.valueColumn = valueColumn;
        this.formatter = formatter;
    }

    /**
     * Draws the bars and labels, or a message if no data is available.
     *
     * @param graphics the graphics used to draw the chart
     */
    @Override
    protected void paintComponent(Graphics graphics) {
        super.paintComponent(graphics);
        FontMetrics metrics = graphics.getFontMetrics();
        int count = Math.min(MAX_BARS, model.getRowCount());

        if (count == 0 || model.getColumnCount() <= Math.max(labelColumn, valueColumn)) {
            graphics.setColor(Color.GRAY);
            graphics.drawString("No data", 14, 30);
            return;
        }

        // Scale with doubles so money keeps its cents; the label column fits the longest name.
        double max = 0;
        int labelWidth = 0;
        int valueWidth = 0;

        for (int row = 0; row < count; row++) {
            Number value = (Number) model.getValueAt(row, valueColumn);
            max = Math.max(max, value.doubleValue());
            labelWidth = Math.max(labelWidth, metrics.stringWidth(String.valueOf(model.getValueAt(row, labelColumn))));
            valueWidth = Math.max(valueWidth, metrics.stringWidth(formatter.apply(value)));
        }

        labelWidth = Math.min(labelWidth, getWidth() / 3);
        int barStart = 14 + labelWidth + 10;
        int barRoom = Math.max(0, getWidth() - barStart - valueWidth - 24);

        for (int row = 0; row < count; row++) {
            Number value = (Number) model.getValueAt(row, valueColumn);
            int y = 25 + row * 27;
            int barWidth = max <= 0 ? 0 : (int) Math.round(barRoom * value.doubleValue() / max);

            graphics.setColor(Color.DARK_GRAY);
            graphics.drawString(String.valueOf(model.getValueAt(row, labelColumn)), 14, y + 14);
            graphics.setColor(new Color(100, 50, 65));
            graphics.fillRect(barStart, y, barWidth, 18);
            graphics.setColor(Color.BLACK);
            graphics.drawString(formatter.apply(value), barStart + barWidth + 8, y + 14);
        }
    }
}