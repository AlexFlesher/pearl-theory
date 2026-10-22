SELECT m.itemName AS menu_item,
    COUNT(mii.ingredientId) AS ingredient_count
FROM MenuItem m
JOIN MenuItemIngredient mii ON m.itemId = mii.itemId
GROUP BY m.itemId, m.itemName
ORDER BY m.itemName;
