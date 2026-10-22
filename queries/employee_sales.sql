SELECT e.employeeId, e.employeeName,
    COUNT(o.orderId) AS orders_processed,
    COALESCE(SUM(o.totalPrice), 0) AS total_sales
FROM Employee e
LEFT JOIN Orders o ON o.processedByEmployee = e.employeeId
    AND o.orderStatus = 'Completed'
GROUP BY e.employeeId, e.employeeName
ORDER BY total_sales DESC;
