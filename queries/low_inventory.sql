SELECT ingredientID, ingredientName, quantityAvailable, reorderAmount
FROM ingredient
WHERE quantityAvailable <= reorderAmount;
