SELECT i.ingredientName
FROM Ingredient i
JOIN menuItemIngredient mii ON i.ingredientID = mii.ingredientID
GROUP BY i.ingredientID, i.ingredientName
HAVING COUNT(DISTINCT mii.itemID) = (
    SELECT COUNT(*) FROM menuItem
);
