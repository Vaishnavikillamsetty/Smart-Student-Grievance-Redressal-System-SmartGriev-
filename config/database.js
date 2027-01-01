const sqlite3 = require('sqlite3');
const { DB_PATH } = require('./paths');
const { prepareDatabase } = require('./schema');

let isConnected = false;

const db = new sqlite3.Database(DB_PATH);

const run = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
    });
});

const all = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
});

// Every query waits for this, so requests that arrive during start-up do not fail.
const ready = (async () => {
    await run('PRAGMA journal_mode = WAL;');
    await run('PRAGMA busy_timeout = 5000;');
    await prepareDatabase(run, all);
    isConnected = true;
    console.log('✅ Database connected successfully (SQLite)');
})();
ready.catch((error) => console.error('❌ Database connection failed:', error.message));

const runAsync = async (sql, params) => {
    await ready;
    return run(sql, params);
};

const allAsync = async (sql, params) => {
    await ready;
    return all(sql, params);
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
    ready,
    runAsync,
    allAsync,
    isConnected: () => isConnected
};
