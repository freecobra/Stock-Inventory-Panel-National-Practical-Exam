

const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/spareparts', async (req, res) => {
    try {
        const [rows] = await db.execute(`SELECT * FROM spare_part ORDER BY SparePartID DESC`);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Could not fetch spare parts.' });
    }
});


router.get('/stockin', async (req, res) => {
    try {
        const sql = `
      SELECT 
        si.StockInID,
        sp.Name AS SparePartName,
        sp.Category,
        si.StockInQuantity,
        si.StockInDate
      FROM stock_in si
      JOIN spare_part sp ON si.SparePartID = sp.SparePartID
      ORDER BY si.StockInDate DESC
    `;
        const [rows] = await db.execute(sql);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Could not fetch stock-in report.' });
    }
});


router.get('/stockout', async (req, res) => {
    try {
        const sql = `
      SELECT 
        so.StockOutID,
        sp.Name AS SparePartName,
        sp.Category,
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
        res.status(500).json({ message: 'Could not fetch stock-out report.' });
    }
});

// --------------------------------------------------

router.get('/status', async (req, res) => {
    try {
        const sql = `
      SELECT 
        sp.SparePartID,
        sp.Name,
        sp.Category,
        sp.Quantity AS CurrentStock,
        sp.UnitPrice,
        sp.TotalPrice,
        CURDATE() AS StatusDate
      FROM spare_part sp
      ORDER BY sp.Name ASC
    `;
        const [rows] = await db.execute(sql);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Could not fetch stock status.' });
    }
});

module.exports = router;
