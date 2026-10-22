SELECT TO_CHAR(DATE_TRUNC('month', timestamp), 'YYYY-MM') AS sale_month,
    COUNT(*) AS orders,
    SUM(totalPrice) AS monthly_sales
FROM Orders
WHERE orderStatus = 'Completed'
GROUP BY sale_month
ORDER BY sale_month;
