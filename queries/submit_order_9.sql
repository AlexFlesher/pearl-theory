UPDATE ingredient i
SET quantityavailable = i.quantityavailable - m.amountused * ?
FROM modifier m
WHERE m.modifiername = i.ingredientname
    AND m.modifierid = ?;
