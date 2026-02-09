// ROBUST Database Migration Script
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'smartgriev.db');

console.log('🔄 Starting Database Migration...\n');
console.log('Database path:', dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Database connection failed:', err);
        process.exit(1);
    }
    console.log('✅ Connected to database\n');
});

// Enable WAL mode
db.run('PRAGMA journal_mode = WAL;');
db.run('PRAGMA busy_timeout = 10000;');

// Function to add column if it doesn't exist
function addColumnIfNotExists(table, column, type, callback) {
    db.all(`PRAGMA table_info(${table})`, (err, columns) => {
        if (err) {
            console.error(`❌ Error checking ${table}:`, err);
            callback(err);
            return;
        }

        const exists = columns.some(col => col.name === column);

        if (exists) {
            console.log(`ℹ️  Column ${table}.${column} already exists`);
            callback(null);
        } else {
            db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`, (err) => {
                if (err) {
                    console.error(`❌ Error adding ${table}.${column}:`, err);
                    callback(err);
                } else {
                    console.log(`✅ Added column ${table}.${column}`);
                    callback(null);
                }
            });
        }
    });
}

// Run migrations sequentially
console.log('📝 Adding columns to users table...');

addColumnIfNotExists('users', 'department', 'TEXT', (err1) => {
    if (err1) process.exit(1);

    addColumnIfNotExists('users', 'active_status', 'INTEGER DEFAULT 1', (err2) => {
        if (err2) process.exit(1);

        console.log('\n📝 Adding columns to grievances table...');

        addColumnIfNotExists('grievances', 'department', 'TEXT', (err3) => {
            if (err3) process.exit(1);

            addColumnIfNotExists('grievances', 'current_handler_role', 'TEXT', (err4) => {
                if (err4) process.exit(1);

                addColumnIfNotExists('grievances', 'current_handler_email', 'TEXT', (err5) => {
                    if (err5) process.exit(1);

                    addColumnIfNotExists('grievances', 'assigned_domain', 'TEXT', (err6) => {
                        if (err6) process.exit(1);

                        addColumnIfNotExists('grievances', 'forwarded_by', 'TEXT', (err7) => {
                            if (err7) process.exit(1);

                            addColumnIfNotExists('grievances', 'forwarded_at', 'DATETIME', (err8) => {
                                if (err8) process.exit(1);

                                console.log('\n📝 Creating new tables...');

                                // Create grievance_history table
                                db.run(`
                                    CREATE TABLE IF NOT EXISTS grievance_history (
                                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                                        grievance_id INTEGER NOT NULL,
                                        action TEXT NOT NULL,
                                        performed_by TEXT NOT NULL,
                                        performed_by_role TEXT NOT NULL,
                                        remarks TEXT,
                                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                                    )
                                `, (err) => {
                                    if (err) {
                                        console.error('❌ Error creating grievance_history:', err);
                                        process.exit(1);
                                    }
                                    console.log('✅ Created grievance_history table');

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
                                            console.error('❌ Error creating departments:', err);
                                            process.exit(1);
                                        }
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
                                                [name, code, email]);
                                        });
                                        console.log('✅ Inserted departments');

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
                                                console.error('❌ Error creating domains:', err);
                                                process.exit(1);
                                            }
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
                                                    [name, email]);
                                            });
                                            console.log('✅ Inserted domains');

                                            console.log('\n🎉 Migration completed successfully!');
                                            db.close();
                                            process.exit(0);
                                        });
                                    });
                                });
                            });
                        });
                    });
                });
            });
        });
    });
});
