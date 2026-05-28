// routes/stockin.js
// Handles HTTP requests related to Stock In records.
// Only INSERT (POST) is allowed on this route as per requirements.

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// --------------------------------------------------
// POST /api/stockin
// Insert a new stock-in event into the Stock_In table
// --------------------------------------------------
router.post('/', async (req, res) => {
    // Extract data from the frontend form
    const { SparePartID, StockInQuantity, StockInDate } = req.body;

    // Validate all fields are present
    if (!SparePartID || !StockInQuantity || !StockInDate) {
        return res.status(400).json({ message: 'All fields are required.' });
    }

    try {
        // Insert the stock-in record
        const sql = `
      INSERT INTO stock_in (SparePartID, StockInQuantity, StockInDate)
      VALUES (?, ?, ?)
    `;

        const [result] = await db.execute(sql, [SparePartID, StockInQuantity, StockInDate]);

        // Also update the Quantity in spare_part table (add incoming stock)
        await db.execute(
            `UPDATE spare_part SET Quantity = Quantity + ?, TotalPrice = (Quantity + ?) * UnitPrice WHERE SparePartID = ?`,
            [StockInQuantity, StockInQuantity, SparePartID]
        );

        res.status(201).json({
            message: '✅ Stock-in recorded successfully!',
            StockInID: result.insertId
        });
    } catch (error) {
        console.error('Error inserting stock-in:', error.message);
        res.status(500).json({ message: 'Server error. Could not record stock-in.' });
    }
});

module.exports = router;
