UPDATE Ingredient i
SET quantityAvailable = i.quantityAvailable - mi.amountRequired * ?
FROM MenuItemIngredient mi
WHERE mi.ingredientId = i.ingredientId
    AND mi.itemId = ?;
