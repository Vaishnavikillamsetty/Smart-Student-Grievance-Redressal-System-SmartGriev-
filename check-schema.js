// Verify database schema
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'smartgriev.db');
const db = new sqlite3.Database(dbPath);

console.log('🔍 Checking database schema...\n');

// Check users table
db.all("PRAGMA table_info(users)", (err, columns) => {
    if (err) {
        console.error('❌ Error checking users table:', err);
    } else {
        console.log('📋 Users table columns:');
        columns.forEach(col => {
            console.log(`  - ${col.name} (${col.type})`);
        });

        const hasDepartment = columns.some(col => col.name === 'department');
        const hasActiveStatus = columns.some(col => col.name === 'active_status');

        console.log('\n✅ Status:');
        console.log(`  Department column: ${hasDepartment ? '✅ EXISTS' : '❌ MISSING'}`);
        console.log(`  Active_status column: ${hasActiveStatus ? '✅ EXISTS' : '❌ MISSING'}`);
    }

    // Check grievances table
    db.all("PRAGMA table_info(grievances)", (err, columns) => {
        if (err) {
            console.error('❌ Error checking grievances table:', err);
        } else {
            console.log('\n📋 Grievances table columns:');
            columns.forEach(col => {
                console.log(`  - ${col.name} (${col.type})`);
            });

            const hasDepartment = columns.some(col => col.name === 'department');
            const hasCurrentHandler = columns.some(col => col.name === 'current_handler_role');

            console.log('\n✅ Status:');
            console.log(`  Department column: ${hasDepartment ? '✅ EXISTS' : '❌ MISSING'}`);
            console.log(`  Current_handler_role column: ${hasCurrentHandler ? '✅ EXISTS' : '❌ MISSING'}`);
        }

        db.close();
    });
});
