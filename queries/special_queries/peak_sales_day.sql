SELECT DATE(timestamp) AS sales_day,
    SUM(totalPrice) AS total_sales
FROM Orders
GROUP BY DATE(timestamp)
ORDER BY total_sales DESC
LIMIT 10;
