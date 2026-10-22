SELECT m.itemId, m.itemName,
    SUM(oi.amountPurchased * oi.price) AS totalRevenue
FROM MenuItem m
JOIN OrderItem oi ON m.itemId = oi.itemId
GROUP BY m.itemId, m.itemName
ORDER BY totalRevenue DESC;
