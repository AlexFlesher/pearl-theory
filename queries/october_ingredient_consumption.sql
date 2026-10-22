SELECT i.ingredientName AS ingredient,
    SUM(oi.amountPurchased * mi.amountRequired) AS amount_used
FROM Orders o
JOIN OrderItem oi ON oi.orderId = o.orderId
JOIN MenuItemIngredient mi ON mi.itemId = oi.itemId
JOIN Ingredient i ON i.ingredientId = mi.ingredientId
WHERE o.orderStatus = 'Completed'
    AND o.timestamp >= ?
    AND o.timestamp < ?
GROUP BY i.ingredientId, i.ingredientName
ORDER BY amount_used DESC;
