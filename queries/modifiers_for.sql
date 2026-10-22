SELECT m.modifierId, m.modifierName, m.additionalCost
FROM Modifier m
JOIN MenuItemModifier mm ON mm.modifierId = m.modifierId
WHERE mm.itemId = ?
    AND m.availability = TRUE
ORDER BY m.modifierId;
