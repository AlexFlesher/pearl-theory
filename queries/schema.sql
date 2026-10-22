DROP TABLE IF EXISTS OrderItem CASCADE;
DROP TABLE IF EXISTS MenuItemIngredient CASCADE;
DROP TABLE IF EXISTS MenuItemModifier CASCADE;
DROP TABLE IF EXISTS Orders CASCADE;
DROP TABLE IF EXISTS Employee CASCADE;
DROP TABLE IF EXISTS Modifier CASCADE;
DROP TABLE IF EXISTS Ingredient CASCADE;
DROP TABLE IF EXISTS MenuItem CASCADE;

CREATE TABLE MenuItem (
    itemId INT PRIMARY KEY,
    itemName VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(50),
    availabilityStatus BOOLEAN NOT NULL
);

CREATE TABLE Ingredient (
    ingredientId INT PRIMARY KEY,
    ingredientName VARCHAR(100) NOT NULL,
    quantityAvailable DECIMAL(10, 2) NOT NULL,
    reorderAmount DECIMAL(10, 2) NOT NULL,
    unitOfMeasure VARCHAR(50) NOT NULL
);

CREATE TABLE Modifier (
    modifierId INT PRIMARY KEY,
    modifierName VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    additionalCost DECIMAL(10, 2) NOT NULL,
    amountUsed DECIMAL(10, 2),
    measurement VARCHAR(50),
    availability BOOLEAN NOT NULL
);

CREATE TABLE Employee (
    employeeId INT PRIMARY KEY,
    employeeName VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL,
    currentStatus VARCHAR(50) NOT NULL
);

CREATE TABLE Orders (
    orderId INT PRIMARY KEY,
    timestamp TIMESTAMP NOT NULL,
    orderStatus VARCHAR(50) NOT NULL,
    totalPrice DECIMAL(10, 2) NOT NULL,
    processedByEmployee INT,

    FOREIGN KEY (processedByEmployee)
        REFERENCES Employee(employeeId)
);

CREATE TABLE OrderItem (
    orderItemId INT PRIMARY KEY,
    orderId INT NOT NULL,
    itemId INT NOT NULL,
    amountPurchased INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    modifications VARCHAR(255),

    FOREIGN KEY (orderId)
        REFERENCES Orders(orderId),

    FOREIGN KEY (itemId)
        REFERENCES MenuItem(itemId)
);

CREATE TABLE MenuItemIngredient (
    itemId INT NOT NULL,
    ingredientId INT NOT NULL,
    amountRequired DECIMAL(10, 2) NOT NULL,

    PRIMARY KEY (itemId, ingredientId),

    FOREIGN KEY (itemId)
        REFERENCES MenuItem(itemId),

    FOREIGN KEY (ingredientId)
        REFERENCES Ingredient(ingredientId)
);

CREATE TABLE MenuItemModifier (
    itemId INT NOT NULL,
    modifierId INT NOT NULL,

    PRIMARY KEY (itemId, modifierId),

    FOREIGN KEY (itemId)
        REFERENCES MenuItem(itemId),

    FOREIGN KEY (modifierId)
        REFERENCES Modifier(modifierId)
);
