const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─────────────────────────────────────────────
// Middleware
// ─────────────────────────────────────────────
app.use(cors({
    origin: 'http://localhost:5174',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));

app.use(express.json());

// ─────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────
const sparePartRoutes = require('./routes/sparepart');
const stockInRoutes = require('./routes/stockin');
const stockOutRoutes = require('./routes/stockout');
const reportsRoutes = require('./routes/reports');
const dashboardRoutes = require('./routes/dashboard');

app.use('/api/spareparts', sparePartRoutes);
app.use('/api/stockin', stockInRoutes);
app.use('/api/stockout', stockOutRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ─────────────────────────────────────────────
// Health Check
// ─────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        message: '🚗 SmartPark SIMS Backend is running!',
        version: '1.1.0'
    });
});

// ─────────────────────────────────────────────
// Start Server
// ─────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});