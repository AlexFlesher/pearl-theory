SELECT EXTRACT(HOUR FROM timestamp) AS hour,
    COUNT(*) AS order_count,
    SUM(totalPrice) AS total_sales
FROM Orders
GROUP BY EXTRACT(HOUR FROM timestamp)
ORDER BY hour;
