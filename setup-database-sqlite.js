const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'smartgriev.db');

async function setupDatabase() {
    const db = new sqlite3.Database(dbPath);

    console.log('✅ Connected to SQLite database');

    // Promisify run
    const run = (sql) => {
        return new Promise((resolve, reject) => {
            db.run(sql, function (err) {
                if (err) reject(err);
                else resolve(this);
            });
        });
    };

    try {
        // Create users table
        await run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT CHECK(role IN ('student', 'admin')) DEFAULT 'student',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Users table created');

        // Create grievances table
        await run(`
            CREATE TABLE IF NOT EXISTS grievances (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER,
                category TEXT CHECK(category IN ('Academic', 'Hostel', 'Infrastructure', 'Safety', 'Administration')) NOT NULL,
                description TEXT NOT NULL,
                image_url TEXT,
                priority TEXT CHECK(priority IN ('LOW', 'MEDIUM', 'HIGH')) DEFAULT 'LOW',
                status TEXT CHECK(status IN ('PENDING', 'IN_PROGRESS', 'RESOLVED', 'OVERDUE')) DEFAULT 'PENDING',
                assigned_department TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                deadline DATETIME,
                is_anonymous INTEGER DEFAULT 0,
                escalation_level TEXT CHECK(escalation_level IN ('Department', 'HOD', 'Principal')) DEFAULT 'Department',
                FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        console.log('✅ Grievances table created');

        // Create feedback table
        await run(`
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                grievance_id INTEGER NOT NULL,
                rating INTEGER CHECK (rating BETWEEN 1 AND 5),
                comment TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (grievance_id) REFERENCES grievances(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ Feedback table created');

        // Create default admin user
        const adminPassword = await bcrypt.hash(require('./config/seedPassword'), 10);
        await run(`
            INSERT OR IGNORE INTO users (name, email, password, role) 
            VALUES ('Admin User', 'admin@smartgriev.com', '${adminPassword}', 'admin')
        `);
        console.log('✅ Default admin user created');
        console.log('   Email: admin@smartgriev.com');
        console.log('   Password: the SEED_PASSWORD value from .env');

        // Create sample student user
        const studentPassword = await bcrypt.hash(require('./config/seedPassword'), 10);
        await run(`
            INSERT OR IGNORE INTO users (name, email, password, role) 
            VALUES ('Test Student', 'student@test.com', '${studentPassword}', 'student')
        `);
        console.log('✅ Sample student user created');
        console.log('   Email: student@test.com');
        console.log('   Password: the SEED_PASSWORD value from .env');

        console.log('\n🎉 Database setup completed successfully!');
        console.log(`📁 Database file created at: ${dbPath}`);
        console.log('\nYou can now run: npm start');

    } catch (error) {
        console.error('❌ Database setup failed:', error.message);
        process.exit(1);
    } finally {
        db.close();
    }
}

setupDatabase();
