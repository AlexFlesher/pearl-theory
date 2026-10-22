import csv
import random
from datetime import datetime, timedelta

with open("database/menu_items.csv") as file:
    menu = list(csv.DictReader(file))

with open("database/employees.csv") as file:
    employees = list(csv.DictReader(file))

orders = []
orderItems = []
date = datetime(2025, 9, 30)

for day in range(365):
    numOrders = random.randint(80, 150)

    if day in [100, 200, 300]:
        numOrders += 200

    for i in range(numOrders):
        time = date + timedelta(days=day, hours=random.randint(10, 21), minutes=random.randint(0, 59))
        orderID = len(orders) + 1
        total = 0

        for j in range(random.randint(1, 4)):
            item = random.choice(menu)
            price = round(float(item["price"]) * 100)
            total += price
            orderItems.append([len(orderItems) + 1, orderID, item["menuItemID"], 1, f"{price / 100:.2f}", "None"])

        employee = random.choice(employees)
        orders.append([orderID, time, "Completed", f"{total / 100:.2f}", employee["employeeID"]])

with open("database/orders.csv", "w", newline="") as file:
    writer = csv.writer(file)
    writer.writerow(["orderID", "timestamp", "orderStatus", "totalPrice", "processedByEmployee"])
    writer.writerows(orders)

with open("database/order_items.csv", "w", newline="") as file:
    writer = csv.writer(file)
    writer.writerow(["orderItemID", "orderID", "itemID", "amountPurchased", "price", "modifications"])
    writer.writerows(orderItems)