SELECT TO_CHAR(DATE_TRUNC('hour', timestamp), 'HH24:00') AS hour,
    COUNT(*) AS orders,
    SUM(totalPrice) AS sales
FROM Orders
WHERE orderStatus = 'Completed'
    AND timestamp >= CURRENT_DATE
    AND timestamp < CURRENT_DATE + INTERVAL '1 day'
GROUP BY DATE_TRUNC('hour', timestamp)
ORDER BY DATE_TRUNC('hour', timestamp);
