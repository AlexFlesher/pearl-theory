SELECT ingredientId, ingredientName, quantityAvailable,
    reorderAmount, unitOfMeasure,
    quantityAvailable <= reorderAmount AS low
FROM Ingredient
ORDER BY ingredientId;
