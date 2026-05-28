-- ============================================================
-- SmartPark Stock Inventory Management System (SIMS) Database
-- Run this SQL file in MySQL to set up the database and tables
-- ============================================================

-- Step 1: Create the database
CREATE DATABASE IF NOT EXISTS SIMS;

-- Step 2: Use the SIMS database
USE SIMS;

-- ============================================================
-- Table 1: Spare_Part (Parent/Master Table)
-- Stores information about each type of spare part in stock.
-- ============================================================
CREATE TABLE IF NOT EXISTS Spare_Part (
  SparePartID   INT AUTO_INCREMENT PRIMARY KEY,  -- Unique ID for each spare part
  Name          VARCHAR(100) NOT NULL,           -- Name of the spare part (e.g., "Brake Pad")
  Category      VARCHAR(100) NOT NULL,           -- Category (e.g., "Engine", "Body")
  Quantity      INT          NOT NULL DEFAULT 0, -- Current quantity in stock
  UnitPrice     DECIMAL(10,2) NOT NULL,          -- Price per single unit
  TotalPrice    DECIMAL(10,2) NOT NULL           -- Total value = Quantity * UnitPrice
);

-- ============================================================
-- Table 2: Stock_In
-- Records every time spare parts are added/purchased into stock.
-- Linked to Spare_Part via SparePartID (Foreign Key).
-- ============================================================
CREATE TABLE IF NOT EXISTS Stock_In (
  StockInID       INT AUTO_INCREMENT PRIMARY KEY, -- Unique ID for this stock-in event
  SparePartID     INT NOT NULL,                   -- Which spare part was stocked in
  StockInQuantity INT NOT NULL,                   -- How many units came in
  StockInDate     DATE NOT NULL,                  -- Date the stock arrived
  
  -- Foreign Key: links to Spare_Part table
  -- ON DELETE CASCADE means if a Spare_Part is deleted, its Stock_In records are also deleted
  FOREIGN KEY (SparePartID) REFERENCES Spare_Part(SparePartID) ON DELETE CASCADE
);

-- ============================================================
-- Table 3: Stock_Out
-- Records every time spare parts are taken out of stock.
-- Linked to Spare_Part via SparePartID (Foreign Key).
-- ============================================================
CREATE TABLE IF NOT EXISTS Stock_Out (
  StockOutID          INT AUTO_INCREMENT PRIMARY KEY, -- Unique ID for this stock-out event
  SparePartID         INT NOT NULL,                   -- Which spare part was taken out
  StockOutQuantity    INT NOT NULL,                   -- How many units taken out
  StockOutUnitPrice   DECIMAL(10,2) NOT NULL,         -- Unit price at time of removal
  StockOutTotalPrice  DECIMAL(10,2) NOT NULL,         -- Total = Qty * UnitPrice
  StockOutDate        DATE NOT NULL,                  -- Date the stock was removed
  
  -- Foreign Key: links to Spare_Part table
  FOREIGN KEY (SparePartID) REFERENCES Spare_Part(SparePartID) ON DELETE CASCADE
);

-- ============================================================
-- Verify tables were created
-- ============================================================
SHOW TABLES;
