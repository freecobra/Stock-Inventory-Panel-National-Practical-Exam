const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.post('/', async (req, res) => {
    console.log("📦 Incoming:", req.body);

    let { Name, Category, Quantity, UnitPrice } = req.body;

    // ─────────────────────────────
    // CLEAN + CONVERT
    // ─────────────────────────────
    Name = (Name || '').trim();
    Category = (Category || '').trim();
    Quantity = Number(Quantity);
    UnitPrice = Number(UnitPrice);

    // ─────────────────────────────
    // VALIDATION (STRICT BUT SAFE)
    // ─────────────────────────────
    if (
        !Name ||
        !Category ||
        !Number.isFinite(Quantity) ||
        !Number.isFinite(UnitPrice) ||
        Quantity <= 0 ||
        UnitPrice <= 0
    ) {
        return res.status(400).json({
            message: "⚠️ Invalid input. Check all fields (must be positive numbers)."
        });
    }

    const TotalPrice = Quantity * UnitPrice;

    try {
        const sql = `
            INSERT INTO Spare_Part
            (Name, Category, Quantity, UnitPrice, TotalPrice)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await db.execute(sql, [
            Name,
            Category,
            Quantity,
            UnitPrice,
            TotalPrice
        ]);

        return res.status(201).json({
            message: "✅ Spare part added successfully!",
            SparePartID: result.insertId,
            TotalPrice
        });

    } catch (error) {
        console.error("❌ DB ERROR:", error);

        return res.status(500).json({
            message: "Database error",
            error: error.message
        });
    }
});

module.exports = router;