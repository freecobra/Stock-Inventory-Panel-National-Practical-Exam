const mysql = require('mysql2/promise'); // Using promise-based version
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
};

const DB_NAME = process.env.DB_NAME || 'sims';

let pool;

async function initializeDB() {
    try {
        // 1. Connect without database initially
        const connection = await mysql.createConnection(dbConfig);
        console.log('🔄 Checking Database...');

        // 2. Create the database if it doesn't exist
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
        console.log(`✅ Database "${DB_NAME}" ensures.`);

        // 3. Switch to the database
        await connection.query(`USE \`${DB_NAME}\`;`);

        // 4. Create Tables if they don't exist
        console.log('🔄 Checking Tables...');

        await connection.query(`
            CREATE TABLE IF NOT EXISTS spare_part (
                SparePartID INT AUTO_INCREMENT PRIMARY KEY,
                Name VARCHAR(100) NOT NULL,
                Category VARCHAR(100) NOT NULL,
                Quantity INT NOT NULL DEFAULT 0,
                UnitPrice DECIMAL(10,2) NOT NULL,
                TotalPrice DECIMAL(10,2) NOT NULL
            );
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS stock_in (
                StockInID INT AUTO_INCREMENT PRIMARY KEY,
                SparePartID INT NOT NULL,
                StockInQuantity INT NOT NULL,
                StockInDate DATE NOT NULL,
                FOREIGN KEY (SparePartID) REFERENCES spare_part(SparePartID) ON DELETE CASCADE
            );
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS stock_out (
                StockOutID INT AUTO_INCREMENT PRIMARY KEY,
                SparePartID INT NOT NULL,
                StockOutQuantity INT NOT NULL,
                StockOutUnitPrice DECIMAL(10,2) NOT NULL,
                StockOutTotalPrice DECIMAL(10,2) NOT NULL,
                StockOutDate DATE NOT NULL,
                FOREIGN KEY (SparePartID) REFERENCES spare_part(SparePartID) ON DELETE CASCADE
            );
        `);

        console.log('✅ All tables verified.');
        await connection.end();

        // 5. Create the connection pool with the database specified
        pool = mysql.createPool({
            ...dbConfig,
            database: DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        console.log('🚀 MySQL Connection Pool established.');
        return pool;

    } catch (error) {
        console.error('❌ Database Initialization failed:', error.message);
        process.exit(1); // Exit if DB fails
    }
}

// Export a proxy or the pool itself after initialization
const poolPromise = initializeDB();

module.exports = {
    execute: async (sql, params) => {
        const p = await poolPromise;
        return p.execute(sql, params);
    },
    query: async (sql, params) => {
        const p = await poolPromise;
        return p.query(sql, params);
    }
};
