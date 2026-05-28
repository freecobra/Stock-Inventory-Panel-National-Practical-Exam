// routes/stockout.js
// Handles HTTP requests related to Stock Out records.
// ALL CRUD operations: GET, POST, PUT, DELETE — as per requirements.

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// --------------------------------------------------
// GET /api/stockout
// Retrieve ALL stock-out records with spare part name
// --------------------------------------------------
router.get('/', async (req, res) => {
    try {
        // JOIN with spare_part to show the spare part name alongside the stock-out data
        const sql = `
      SELECT 
        so.StockOutID,
        so.SparePartID,
        sp.Name AS SparePartName,
        so.StockOutQuantity,
        so.StockOutUnitPrice,
        so.StockOutTotalPrice,
        so.StockOutDate
      FROM stock_out so
      JOIN spare_part sp ON so.SparePartID = sp.SparePartID
      ORDER BY so.StockOutDate DESC
    `;
        const [rows] = await db.execute(sql);
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error fetching stock-out records:', error.message);
        res.status(500).json({ message: 'Server error. Could not fetch records.' });
    }
});

// --------------------------------------------------
// POST /api/stockout
// Insert a new stock-out record
// --------------------------------------------------
router.post('/', async (req, res) => {
    const { SparePartID, StockOutQuantity, StockOutUnitPrice, StockOutDate } = req.body;

    // Validate all required fields
    if (!SparePartID || !StockOutQuantity || !StockOutUnitPrice || !StockOutDate) {
        return res.status(400).json({ message: 'All fields are required.' });
    }

    // Calculate total price for this stock-out
    const StockOutTotalPrice = parseFloat(StockOutQuantity) * parseFloat(StockOutUnitPrice);

    try {
        const sql = `
      INSERT INTO stock_out (SparePartID, StockOutQuantity, StockOutUnitPrice, StockOutTotalPrice, StockOutDate)
      VALUES (?, ?, ?, ?, ?)
    `;
        const [result] = await db.execute(sql, [
            SparePartID, StockOutQuantity, StockOutUnitPrice, StockOutTotalPrice, StockOutDate
        ]);

        // Also reduce the stock quantity in spare_part table
        await db.execute(
            `UPDATE spare_part SET Quantity = Quantity - ?, TotalPrice = (Quantity - ?) * UnitPrice WHERE SparePartID = ?`,
            [StockOutQuantity, StockOutQuantity, SparePartID]
        );

        res.status(201).json({
            message: '✅ Stock-out recorded successfully!',
            StockOutID: result.insertId,
            StockOutTotalPrice
        });
    } catch (error) {
        console.error('Error inserting stock-out:', error.message);
        res.status(500).json({ message: 'Server error. Could not record stock-out.' });
    }
});

// --------------------------------------------------
// PUT /api/stockout/:id
// Update an existing stock-out record by its ID
// --------------------------------------------------
router.put('/:id', async (req, res) => {
    const { id } = req.params; // Get the StockOutID from the URL
    const { SparePartID, StockOutQuantity, StockOutUnitPrice, StockOutDate } = req.body;

    if (!SparePartID || !StockOutQuantity || !StockOutUnitPrice || !StockOutDate) {
        return res.status(400).json({ message: 'All fields are required.' });
    }

    const StockOutTotalPrice = parseFloat(StockOutQuantity) * parseFloat(StockOutUnitPrice);

    try {
        const sql = `
      UPDATE stock_out
      SET SparePartID = ?, StockOutQuantity = ?, StockOutUnitPrice = ?, StockOutTotalPrice = ?, StockOutDate = ?
      WHERE StockOutID = ?
    `;
        const [result] = await db.execute(sql, [
            SparePartID, StockOutQuantity, StockOutUnitPrice, StockOutTotalPrice, StockOutDate, id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Stock-out record not found.' });
        }

        res.status(200).json({ message: '✅ Stock-out updated successfully!', StockOutTotalPrice });
    } catch (error) {
        console.error('Error updating stock-out:', error.message);
        res.status(500).json({ message: 'Server error. Could not update record.' });
    }
});

// --------------------------------------------------
// DELETE /api/stockout/:id
// Delete a stock-out record by its ID
// --------------------------------------------------
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const sql = `DELETE FROM stock_out WHERE StockOutID = ?`;
        const [result] = await db.execute(sql, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Stock-out record not found.' });
        }

        res.status(200).json({ message: '✅ Stock-out record deleted successfully!' });
    } catch (error) {
        console.error('Error deleting stock-out:', error.message);
        res.status(500).json({ message: 'Server error. Could not delete record.' });
    }
});

module.exports = router;
