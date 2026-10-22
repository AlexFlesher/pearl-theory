SELECT DATE_TRUNC('week', timestamp)::date AS week,
    COUNT(*) AS order_count
FROM Orders
GROUP BY DATE_TRUNC('week', timestamp)
ORDER BY week;
