SELECT itemId, itemName, price, category
FROM MenuItem
WHERE availabilityStatus = TRUE
ORDER BY category, itemId;
