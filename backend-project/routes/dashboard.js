

const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/stats', async (req, res) => {
    try {
        const [[partRow]] = await db.execute(`SELECT COUNT(*) AS cnt, COALESCE(SUM(TotalPrice),0) AS val, SUM(Quantity < 5) AS low FROM spare_part`);
        const [[siRow]] = await db.execute(`SELECT COUNT(*) AS cnt FROM stock_in`);
        const [[soRow]] = await db.execute(`SELECT COUNT(*) AS cnt FROM stock_out`);

        res.status(200).json({
            totalParts: partRow.cnt,
            totalStockIn: siRow.cnt,
            totalStockOut: soRow.cnt,
            totalValue: Number(partRow.val).toFixed(2),
            lowStock: partRow.low,
        });
    } catch (error) {
        console.error('Dashboard stats error:', error.message);
        res.status(500).json({ message: 'Could not load dashboard stats.' });
    }
});

module.exports = router;
