SELECT COUNT(*) AS total_orders,
    ROUND(AVG(totalPrice), 2) AS average_order_value
FROM Orders
WHERE orderStatus = 'Completed';
