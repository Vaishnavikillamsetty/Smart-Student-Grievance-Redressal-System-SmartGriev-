// Create Fresh Database with Complete Schema
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'smartgriev_new.db');

console.log('🔄 Creating fresh database with complete schema...\n');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Database creation failed:', err);
        process.exit(1);
    }
    console.log('✅ Database created\n');
});

// Enable WAL mode
db.run('PRAGMA journal_mode = WAL;');
db.run('PRAGMA busy_timeout = 10000;');

// Create users table with ALL columns
db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'student',
        roll_number TEXT,
        department TEXT,
        active_status INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`, (err) => {
    if (err) {
        console.error('❌ Error creating users table:', err);
        process.exit(1);
    }
    console.log('✅ Created users table with department column');

    // Create grievances table with ALL columns
    db.run(`
        CREATE TABLE IF NOT EXISTS grievances (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL,
            category TEXT NOT NULL,
            description TEXT NOT NULL,
            image_url TEXT,
            priority TEXT DEFAULT 'medium',
            status TEXT DEFAULT 'pending',
            deadline DATETIME,
            is_anonymous INTEGER DEFAULT 0,
            department TEXT,
            current_handler_role TEXT,
            current_handler_email TEXT,
            assigned_domain TEXT,
            forwarded_by TEXT,
            forwarded_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES users(id)
        )
    `, (err) => {
        if (err) {
            console.error('❌ Error creating grievances table:', err);
            process.exit(1);
        }
        console.log('✅ Created grievances table with all hierarchical columns');

        // Create feedback table
        db.run(`
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                grievance_id INTEGER NOT NULL,
                student_id INTEGER NOT NULL,
                rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
                comments TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (grievance_id) REFERENCES grievances(id),
                FOREIGN KEY (student_id) REFERENCES users(id)
            )
        `, (err) => {
            if (err) {
                console.error('❌ Error creating feedback table:', err);
                process.exit(1);
            }
            console.log('✅ Created feedback table');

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
                    console.error('❌ Error creating grievance_history table:', err);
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
                        console.error('❌ Error creating departments table:', err);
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

                    const stmt = db.prepare('INSERT INTO departments (name, code, hod_email) VALUES (?, ?, ?)');
                    departments.forEach(([name, code, email]) => {
                        stmt.run(name, code, email);
                    });
                    stmt.finalize();
                    console.log('✅ Inserted 6 departments');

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
                            console.error('❌ Error creating domains table:', err);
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

                        const stmt2 = db.prepare('INSERT INTO domains (name, admin_email) VALUES (?, ?)');
                        domains.forEach(([name, email]) => {
                            stmt2.run(name, email);
                        });
                        stmt2.finalize();
                        console.log('✅ Inserted 6 domains');

                        // Create test accounts
                        console.log('\n📝 Creating test accounts...');
                        const hashedPassword = bcrypt.hashSync('hod123', 10);

                        const testAccounts = [
                            ['HOD CSE', 'hod.cse@adityatekkali.edu.in', 'department_admin', null, 'CSE'],
                            ['HOD ECE', 'hod.ece@adityatekkali.edu.in', 'department_admin', null, 'ECE'],
                            ['HOD EEE', 'hod.eee@adityatekkali.edu.in', 'department_admin', null, 'EEE'],
                            ['HOD MECH', 'hod.mech@adityatekkali.edu.in', 'department_admin', null, 'MECH'],
                            ['HOD CIVIL', 'hod.civil@adityatekkali.edu.in', 'department_admin', null, 'CIVIL'],
                            ['HOD IT', 'hod.it@adityatekkali.edu.in', 'department_admin', null, 'IT'],
                            ['Principal', 'principal@adityatekkali.edu.in', 'principal', null, null],
                            ['Hostel Admin', 'hostel.admin@adityatekkali.edu.in', 'domain_admin', null, null],
                            ['Exam Admin', 'exam.admin@adityatekkali.edu.in', 'domain_admin', null, null],
                            ['Maintenance Admin', 'maintenance.admin@adityatekkali.edu.in', 'domain_admin', null, null],
                            ['IT Admin', 'it.admin@adityatekkali.edu.in', 'domain_admin', null, null],
                            ['Library Admin', 'library.admin@adityatekkali.edu.in', 'domain_admin', null, null],
                            ['Transport Admin', 'transport.admin@adityatekkali.edu.in', 'domain_admin', null, null]
                        ];

                        const stmt3 = db.prepare('INSERT INTO users (name, email, password, role, roll_number, department) VALUES (?, ?, ?, ?, ?, ?)');
                        testAccounts.forEach(([name, email, role, roll, dept]) => {
                            stmt3.run(name, email, hashedPassword, role, roll, dept);
                        });
                        stmt3.finalize();
                        console.log('✅ Created 13 test accounts');

                        console.log('\n🎉 Fresh database created successfully!');
                        console.log('\n📝 Next steps:');
                        console.log('1. Rename smartgriev.db to smartgriev_old.db');
                        console.log('2. Rename smartgriev_new.db to smartgriev.db');
                        console.log('3. Restart the server');

                        db.close();
                        process.exit(0);
                    });
                });
            });
        });
    });
});
