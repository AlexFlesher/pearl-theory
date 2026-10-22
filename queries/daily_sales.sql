SELECT DATE(timestamp) AS sale_date,
    COUNT(*) AS orders,
    SUM(totalPrice) AS daily_sales
FROM Orders
WHERE orderStatus = 'Completed'
GROUP BY sale_date
ORDER BY sale_date;
