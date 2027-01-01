// Create Test HOD Accounts
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'smartgriev.db');
const db = new sqlite3.Database(dbPath);

console.log('🔄 Creating Test HOD Accounts...\n');

async function createAccounts() {
    const password = await bcrypt.hash(require('./config/seedPassword'), 10);

    db.serialize(() => {
        // Create HOD accounts for each department
        const hods = [
            ['Dr. CSE HOD', 'hod.cse@adityatekkali.edu.in', 'CSE'],
            ['Dr. ECE HOD', 'hod.ece@adityatekkali.edu.in', 'ECE'],
            ['Dr. EEE HOD', 'hod.eee@adityatekkali.edu.in', 'EEE'],
            ['Dr. MECH HOD', 'hod.mech@adityatekkali.edu.in', 'MECH'],
            ['Dr. CIVIL HOD', 'hod.civil@adityatekkali.edu.in', 'CIVIL'],
            ['Dr. IT HOD', 'hod.it@adityatekkali.edu.in', 'IT']
        ];

        hods.forEach(([name, email, dept]) => {
            db.run(`
                INSERT OR REPLACE INTO users (name, email, password, role, department, active_status)
                VALUES (?, ?, ?, 'department_admin', ?, 1)
            `, [name, email, password, dept], (err) => {
                if (err) {
                    console.error(`❌ Error creating ${dept} HOD:`, err.message);
                } else {
                    console.log(`✅ Created ${dept} HOD: ${email}`);
                }
            });
        });

        // Create Principal account
        db.run(`
            INSERT OR REPLACE INTO users (name, email, password, role, active_status)
            VALUES ('Dr. Principal', 'principal@adityatekkali.edu.in', ?, 'principal', 1)
        `, [password], (err) => {
            if (err) {
                console.error('❌ Error creating Principal:', err.message);
            } else {
                console.log('✅ Created Principal: principal@adityatekkali.edu.in');
            }
        });

        // Create Domain Admin accounts
        const domains = [
            ['Hostel Warden', 'hostel.admin@adityatekkali.edu.in'],
            ['Exam Controller', 'exam.admin@adityatekkali.edu.in'],
            ['Maintenance Head', 'maintenance.admin@adityatekkali.edu.in'],
            ['IT Infrastructure Head', 'it.admin@adityatekkali.edu.in'],
            ['Library Head', 'library.admin@adityatekkali.edu.in'],
            ['Transport Head', 'transport.admin@adityatekkali.edu.in']
        ];

        domains.forEach(([name, email]) => {
            db.run(`
                INSERT OR REPLACE INTO users (name, email, password, role, active_status)
                VALUES (?, ?, ?, 'domain_admin', 1)
            `, [name, email, password], (err) => {
                if (err) {
                    console.error(`❌ Error creating ${name}:`, err.message);
                } else {
                    console.log(`✅ Created Domain Admin: ${email}`);
                }
            });
        });

        setTimeout(() => {
            console.log('\n🎉 All test accounts created!');
            console.log('\n📝 Login Credentials:');
            console.log('  HODs: hod.cse@adityatekkali.edu.in / SEED_PASSWORD');
            console.log('  Principal: principal@adityatekkali.edu.in / SEED_PASSWORD');
            console.log('  Domain Admins: hostel.admin@adityatekkali.edu.in / SEED_PASSWORD');
            console.log('\n✨ You can now test the hierarchical system!');
            db.close();
            process.exit(0);
        }, 2000);
    });
}

createAccounts().catch(err => {
    console.error('Error:', err);
    process.exit(1);
});
