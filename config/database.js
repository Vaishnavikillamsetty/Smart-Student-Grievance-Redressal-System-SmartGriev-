// Graceful database connection with fallback
let db = null;
let isConnected = false;

try {
    const sqlite3 = require('sqlite3');
    const path = require('path');

    const dbPath = path.join(__dirname, '..', 'smartgriev_new.db');

    db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('❌ Database connection failed:', err.message);
            console.log('⚠️  Server will start but database operations will fail');
            console.log('💡 Please install Node.js v18 LTS to fix this issue');
        } else {
            console.log('✅ Database connected successfully (SQLite)');
            isConnected = true;
            db.run('PRAGMA journal_mode = WAL;');
            db.run('PRAGMA busy_timeout = 5000;');
        }
    });
} catch (error) {
    console.error('❌ SQLite module not available:', error.message);
    console.log('⚠️  Server will start in limited mode');
    console.log('💡 Install Node.js v18 LTS from nodejs.org to enable database');
}

// Promisify database operations
const runAsync = (sql, params = []) => {
    if (!db || !isConnected) {
        return Promise.reject(new Error('Database not connected. Please install Node.js v18 LTS.'));
    }
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
};

const allAsync = (sql, params = []) => {
    if (!db || !isConnected) {
        return Promise.reject(new Error('Database not connected. Please install Node.js v18 LTS.'));
    }
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

// Export promisified functions compatible with mysql2 format
module.exports = {
    query: async (sql, params = []) => {
        const sqlLower = sql.toLowerCase().trim();

        if (sqlLower.startsWith('select')) {
            const rows = await allAsync(sql, params);
            return [rows];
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
    allAsync,
    isConnected: () => isConnected
};
