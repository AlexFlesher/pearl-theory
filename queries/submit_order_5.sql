SELECT COUNT(*)
FROM modifier m
JOIN ingredient i ON m.modifiername = i.ingredientname
WHERE m.modifierid = ?
    AND i.quantityavailable < m.amountused * ?;
