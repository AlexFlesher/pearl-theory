\set ON_ERROR_STOP on

BEGIN;

TRUNCATE TABLE orderitem, orders, menuitem, modifier, ingredient, employee
RESTART IDENTITY CASCADE;

\copy Employee(employeeId, employeeName, role, currentStatus, pin) FROM 'database/employees.csv' WITH (FORMAT csv, HEADER true);
\copy MenuItem(itemId, itemName, price, category, availabilityStatus) FROM 'database/menu_items.csv' WITH (FORMAT csv, HEADER true);
\copy Ingredient(ingredientId, ingredientName, quantityAvailable, reorderAmount, unitOfMeasure) FROM 'database/ingredients.csv' WITH (FORMAT csv, HEADER true);
\copy Modifier(modifierId, modifierName, category, additionalCost, amountUsed, measurement, availability) FROM 'database/modifiers.csv' WITH (FORMAT csv, HEADER true);
\copy MenuItemIngredient(itemId, ingredientId, amountRequired) FROM 'database/menu_item_ingredients.csv' WITH (FORMAT csv, HEADER true);
\copy MenuItemModifier(itemId, modifierId) FROM 'database/menu_item_modifiers.csv' WITH (FORMAT csv, HEADER true);
\copy Orders(orderId, timestamp, orderStatus, totalPrice, processedByEmployee) FROM 'database/orders.csv' WITH (FORMAT csv, HEADER true);
\copy OrderItem(orderItemId, orderId, itemId, amountPurchased, price, modifications) FROM 'database/order_items.csv' WITH (FORMAT csv, HEADER true);

COMMIT;
