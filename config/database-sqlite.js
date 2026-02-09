const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database file in project root
const dbPath = path.join(__dirname, '..', 'smartgriev.db');

// Create connection
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Database connection failed:', err.message);
    } else {
        console.log('✅ Database connected successfully');
    }
});

// Promisify database operations
const runAsync = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
};

const getAsync = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

const allAsync = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

// Export promisified functions
module.exports = {
    query: async (sql, params = []) => {
        // Determine query type
        const sqlLower = sql.toLowerCase().trim();

        if (sqlLower.startsWith('select')) {
            const rows = await allAsync(sql, params);
            return [rows]; // Return in mysql2 format [rows, fields]
        } else if (sqlLower.startsWith('insert')) {
            const result = await runAsync(sql, params);
            return [{ insertId: result.lastID, affectedRows: result.changes }];
        } else {
            const result = await runAsync(sql, params);
            return [{ affectedRows: result.changes }];
        }
    },
    db,
    runAsync,
    getAsync,
    allAsync
};
