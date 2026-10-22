SELECT COUNT(*)
FROM menuitemingredient mi
JOIN ingredient i ON mi.ingredientid = i.ingredientid
WHERE mi.itemid = ?
    AND i.quantityavailable < mi.amountrequired * ?;
