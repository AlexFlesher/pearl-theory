SELECT COALESCE(MAX(orderItemId), 0) + 1
FROM OrderItem;
