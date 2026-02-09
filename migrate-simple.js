// Simple Migration Script
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'smartgriev.db');

console.log('🔄 Starting Migration...\n');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Database connection failed:', err);
        process.exit(1);
    }

    // Enable WAL mode
    db.run('PRAGMA journal_mode = WAL;');
    db.run('PRAGMA busy_timeout = 10000;');

    // Run migrations
    db.serialize(() => {
        // Add department column to users
        db.run('ALTER TABLE users ADD COLUMN department TEXT', (err) => {
            if (err && !err.message.includes('duplicate')) {
                console.error('Error adding department:', err);
            } else if (!err) {
                console.log('✅ Added department column to users');
            } else {
                console.log('ℹ️  Department column already exists');
            }
        });

        // Add active_status column to users
        db.run('ALTER TABLE users ADD COLUMN active_status INTEGER DEFAULT 1', (err) => {
            if (err && !err.message.includes('duplicate')) {
                console.error('Error adding active_status:', err);
            } else if (!err) {
                console.log('✅ Added active_status column to users');
            } else {
                console.log('ℹ️  Active_status column already exists');
            }
        });

        // Add columns to grievances table
        const grievanceColumns = [
            'department TEXT',
            'current_handler_role TEXT',
            'current_handler_email TEXT',
            'assigned_domain TEXT',
            'forwarded_by TEXT',
            'forwarded_at DATETIME'
        ];

        grievanceColumns.forEach(column => {
            const columnName = column.split(' ')[0];
            db.run(`ALTER TABLE grievances ADD COLUMN ${column}`, (err) => {
                if (err && !err.message.includes('duplicate')) {
                    console.error(`Error adding ${columnName}:`, err);
                } else if (!err) {
                    console.log(`✅ Added ${columnName} column to grievances`);
                } else {
                    console.log(`ℹ️  ${columnName} column already exists`);
                }
            });
        });

        // Create grievance_history table
        db.run(`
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
        `, (err) => {
            if (err) {
                console.error('Error creating grievance_history:', err);
            } else {
                console.log('✅ Created grievance_history table');
            }
        });

        // Create departments table
        db.run(`
            CREATE TABLE IF NOT EXISTS departments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                code TEXT UNIQUE NOT NULL,
                hod_email TEXT,
                active INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `, (err) => {
            if (err) {
                console.error('Error creating departments:', err);
            } else {
                console.log('✅ Created departments table');

                // Insert departments
                const departments = [
                    ['Computer Science Engineering', 'CSE', 'hod.cse@adityatekkali.edu.in'],
                    ['Electronics and Communication Engineering', 'ECE', 'hod.ece@adityatekkali.edu.in'],
                    ['Electrical and Electronics Engineering', 'EEE', 'hod.eee@adityatekkali.edu.in'],
                    ['Mechanical Engineering', 'MECH', 'hod.mech@adityatekkali.edu.in'],
                    ['Civil Engineering', 'CIVIL', 'hod.civil@adityatekkali.edu.in'],
                    ['Information Technology', 'IT', 'hod.it@adityatekkali.edu.in']
                ];

                departments.forEach(([name, code, email]) => {
                    db.run('INSERT OR IGNORE INTO departments (name, code, hod_email) VALUES (?, ?, ?)',
                        [name, code, email], (err) => {
                            if (!err) {
                                console.log(`  ✅ Added ${code} department`);
                            }
                        });
                });
            }
        });

        // Create domains table
        db.run(`
            CREATE TABLE IF NOT EXISTS domains (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                admin_email TEXT,
                active INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `, (err) => {
            if (err) {
                console.error('Error creating domains:', err);
            } else {
                console.log('✅ Created domains table');

                // Insert domains
                const domains = [
                    ['Hostel', 'hostel.admin@adityatekkali.edu.in'],
                    ['Examination', 'exam.admin@adityatekkali.edu.in'],
                    ['Maintenance', 'maintenance.admin@adityatekkali.edu.in'],
                    ['IT Infrastructure', 'it.admin@adityatekkali.edu.in'],
                    ['Library', 'library.admin@adityatekkali.edu.in'],
                    ['Transport', 'transport.admin@adityatekkali.edu.in']
                ];

                domains.forEach(([name, email]) => {
                    db.run('INSERT OR IGNORE INTO domains (name, admin_email) VALUES (?, ?)',
                        [name, email], (err) => {
                            if (!err) {
                                console.log(`  ✅ Added ${name} domain`);
                            }
                        });
                });
            }
        });

        // Upgrade admin to super_admin
        db.run("UPDATE users SET role = 'super_admin' WHERE email = 'admin@smartgriev.com'", (err) => {
            if (!err) {
                console.log('✅ Upgraded admin to super_admin');
            }
        });

        // Wait a bit then close
        setTimeout(() => {
            console.log('\n🎉 Migration completed!');
            db.close();
            process.exit(0);
        }, 2000);
    });
});
