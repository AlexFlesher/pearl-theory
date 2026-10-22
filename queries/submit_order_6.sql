INSERT INTO Orders (orderId, timestamp, orderStatus, totalPrice, processedByEmployee)
VALUES (?, NOW(), 'Completed', ?, ?);
