// Create test accounts in smartgriev_new.db
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'smartgriev_new.db');

console.log('🔄 Creating test accounts in new database...\n');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Database connection failed:', err);
        process.exit(1);
    }
    console.log('✅ Connected to database\n');
});

// Hash password
const hashedPassword = bcrypt.hashSync(require('./config/seedPassword'), 10);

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

console.log('📝 Inserting test accounts...\n');

const stmt = db.prepare('INSERT OR REPLACE INTO users (name, email, password, role, roll_number, department) VALUES (?, ?, ?, ?, ?, ?)');

testAccounts.forEach(([name, email, role, roll, dept]) => {
    stmt.run(name, email, hashedPassword, role, roll, dept, (err) => {
        if (err) {
            console.error(`❌ Error inserting ${email}:`, err);
        } else {
            console.log(`✅ Created: ${email} (${role})`);
        }
    });
});

stmt.finalize(() => {
    console.log('\n🎉 All test accounts created!');
    console.log('\n📋 Summary:');
    console.log('   - 6 HOD accounts');
    console.log('   - 1 Principal account');
    console.log('   - 6 Domain Admin accounts');
    console.log('\n🔑 Password for all accounts: the SEED_PASSWORD value from .env');

    db.close();
});
