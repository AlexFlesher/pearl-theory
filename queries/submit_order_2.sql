SELECT COALESCE(MAX(orderId), 0) + 1
FROM Orders;
