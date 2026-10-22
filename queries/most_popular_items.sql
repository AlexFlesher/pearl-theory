SELECT m.itemName AS drink_name,
    SUM(oi.amountPurchased) AS units_sold
FROM orderItem oi
JOIN menuItem m ON oi.itemID = m.itemID
GROUP BY m.itemID, m.itemName
ORDER BY units_sold DESC;
