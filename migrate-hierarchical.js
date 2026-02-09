// Database Migration Script for Hierarchical Grievance System
// This script EXTENDS the existing database without losing any data

const { db, runAsync, allAsync } = require('./config/database');

console.log('🔄 Starting Hierarchical System Migration...\n');
console.log('⚠️  This will NOT delete any existing data!\n');

// Use the database functions from config
const run = runAsync;
const get = async (sql, params = []) => {
    const rows = await allAsync(sql, params);
    return rows[0];
};

async function migrate() {
    try {
        // ========================================
        // STEP 1: Extend users table
        // ========================================
        console.log('📊 STEP 1: Extending users table...');

        try {
            await run('ALTER TABLE users ADD COLUMN department TEXT');
            console.log('  ✅ Added column: department');
        } catch (err) {
            if (err.message.includes('duplicate column')) {
                console.log('  ℹ️  Column "department" already exists');
            } else throw err;
        }

        try {
            await run('ALTER TABLE users ADD COLUMN active_status INTEGER DEFAULT 1');
            console.log('  ✅ Added column: active_status');
        } catch (err) {
            if (err.message.includes('duplicate column')) {
                console.log('  ℹ️  Column "active_status" already exists');
            } else throw err;
        }

        // Update existing admin to super_admin
        const result = await run("UPDATE users SET role = 'super_admin' WHERE email = 'admin@smartgriev.com' AND role = 'admin'");
        if (result.changes > 0) {
            console.log('  ✅ Upgraded admin to super_admin');
        } else {
            console.log('  ℹ️  Admin already upgraded or not found');
        }

        console.log('✅ Users table updated\n');

        // ========================================
        // STEP 2: Extend grievances table
        // ========================================
        console.log('📊 STEP 2: Extending grievances table...');

        const grievanceColumns = [
            'department TEXT',
            'current_handler_role TEXT DEFAULT "department_admin"',
            'current_handler_email TEXT',
            'assigned_domain TEXT',
            'forwarded_by TEXT',
            'forwarded_at DATETIME'
        ];

        for (const column of grievanceColumns) {
            const columnName = column.split(' ')[0];
            try {
                await run(`ALTER TABLE grievances ADD COLUMN ${column}`);
                console.log(`  ✅ Added column: ${columnName}`);
            } catch (err) {
                if (err.message.includes('duplicate column')) {
                    console.log(`  ℹ️  Column "${columnName}" already exists`);
                } else throw err;
            }
        }

        console.log('✅ Grievances table updated\n');

        // ========================================
        // STEP 3: Create grievance_history table
        // ========================================
        console.log('📊 STEP 3: Creating grievance_history table...');

        await run(`
            CREATE TABLE IF NOT EXISTS grievance_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                grievance_id INTEGER NOT NULL,
                action TEXT NOT NULL,
                performed_by TEXT NOT NULL,
                performed_by_role TEXT NOT NULL,
                remarks TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (grievance_id) REFERENCES grievances(id) ON DELETE CASCADE
            )
        `);
        console.log('  ✅ Grievance history table created');
        console.log('✅ Grievance history ready\n');

        // ========================================
        // STEP 4: Create departments table
        // ========================================
        console.log('📊 STEP 4: Creating departments table...');

        await run(`
            CREATE TABLE IF NOT EXISTS departments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                code TEXT UNIQUE NOT NULL,
                hod_email TEXT,
                active INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('  ✅ Departments table created');

        // Insert default departments
        const departments = [
            ['Computer Science Engineering', 'CSE'],
            ['Electronics and Communication Engineering', 'ECE'],
            ['Electrical and Electronics Engineering', 'EEE'],
            ['Mechanical Engineering', 'MECH'],
            ['Civil Engineering', 'CIVIL'],
            ['Information Technology', 'IT']
        ];

        let insertedCount = 0;
        for (const [name, code] of departments) {
            try {
                await run('INSERT INTO departments (name, code) VALUES (?, ?)', [name, code]);
                insertedCount++;
            } catch (err) {
                if (!err.message.includes('UNIQUE constraint')) {
                    throw err;
                }
            }
        }

        if (insertedCount > 0) {
            console.log(`  ✅ Inserted ${insertedCount} departments`);
        } else {
            console.log('  ℹ️  Departments already exist');
        }
        console.log('✅ Departments ready\n');

        // ========================================
        // STEP 5: Create domains table
        // ========================================
        console.log('📊 STEP 5: Creating domains table...');

        await run(`
            CREATE TABLE IF NOT EXISTS domains (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                admin_email TEXT,
                active INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('  ✅ Domains table created');

        // Insert default domains
        const domains = [
            'Hostel',
            'Examination',
            'Maintenance',
            'IT Infrastructure',
            'Library',
            'Transport'
        ];

        insertedCount = 0;
        for (const domain of domains) {
            try {
                await run('INSERT INTO domains (name) VALUES (?)', [domain]);
                insertedCount++;
            } catch (err) {
                if (!err.message.includes('UNIQUE constraint')) {
                    throw err;
                }
            }
        }

        if (insertedCount > 0) {
            console.log(`  ✅ Inserted ${insertedCount} domains`);
        } else {
            console.log('  ℹ️  Domains already exist');
        }
        console.log('✅ Domains ready\n');

        // ========================================
        // VERIFICATION
        // ========================================
        console.log('🔍 VERIFICATION:\n');

        // Count users
        const userCount = await get('SELECT COUNT(*) as count FROM users');
        console.log(`  👥 Total users: ${userCount.count}`);

        // Count grievances
        const grievanceCount = await get('SELECT COUNT(*) as count FROM grievances');
        console.log(`  📝 Total grievances: ${grievanceCount.count}`);

        // Count departments
        const deptCount = await get('SELECT COUNT(*) as count FROM departments');
        console.log(`  🏛️  Total departments: ${deptCount.count}`);

        // Count domains
        const domainCount = await get('SELECT COUNT(*) as count FROM domains');
        console.log(`  🎯 Total domains: ${domainCount.count}`);

        console.log('\n' + '='.repeat(60));
        console.log('🎉 MIGRATION COMPLETED SUCCESSFULLY!');
        console.log('='.repeat(60));
        console.log('\n📋 Summary:');
        console.log('  ✅ Users table extended (department, active_status)');
        console.log('  ✅ Grievances table extended (6 new columns)');
        console.log('  ✅ Grievance history table created');
        console.log('  ✅ Departments table created (6 departments)');
        console.log('  ✅ Domains table created (6 domains)');
        console.log('  ✅ Admin upgraded to super_admin');
        console.log('\n✨ All existing data is safe!');
        console.log('✨ Your system is ready for hierarchical routing!\n');

        console.log('📝 Next Steps:');
        console.log('  1. Create department admin accounts');
        console.log('  2. Create principal account');
        console.log('  3. Create domain admin accounts');
        console.log('  4. Update frontend for role-based dashboards');
        console.log('  5. Test the hierarchical flow\n');

    } catch (error) {
        console.error('\n❌ MIGRATION FAILED!');
        console.error('Error:', error.message);
        console.error('\n💡 Tips:');
        console.error('  - If you see "duplicate column" errors, the migration may have already run');
        console.error('  - Check if smartgriev.db exists in the project root');
        console.error('  - Make sure no other process is using the database');
        throw error;
    }
}

// Run migration
migrate()
    .then(() => {
        console.log('✅ Migration completed successfully!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    });
