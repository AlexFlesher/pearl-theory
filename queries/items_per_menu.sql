SELECT m.itemName AS drink_name,
    STRING_AGG(
        i.ingredientName || ' (' || mii.amountRequired || i.unitOfMeasure || ')',
        ', '
    ) AS ingredients_needed
FROM menuItem m
JOIN menuItemIngredient mii ON m.itemID = mii.itemID
JOIN ingredient i ON mii.ingredientID = i.ingredientID
GROUP BY m.itemID, m.itemName;
