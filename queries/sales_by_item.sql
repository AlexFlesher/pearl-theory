SELECT m.itemName AS "Item",
    m.category AS "Category",
    SUM(oi.amountPurchased) AS "Units Sold",
    COUNT(DISTINCT o.orderId) AS "Orders",
    SUM(oi.amountPurchased * oi.price) AS "Revenue"
FROM Orders o
JOIN OrderItem oi ON oi.orderId = o.orderId
JOIN MenuItem m ON m.itemId = oi.itemId
WHERE o.orderStatus = 'Completed'
    AND o.timestamp >= ?
    AND o.timestamp < ?
GROUP BY m.itemId, m.itemName, m.category
ORDER BY "Revenue" DESC, "Item";
