// Verify test accounts in database
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'smartgriev_new.db');
const db = new sqlite3.Database(dbPath);

console.log('🔍 Checking test accounts...\n');

// Check all users
db.all("SELECT id, name, email, role, department FROM users", (err, users) => {
    if (err) {
        console.error('❌ Error:', err);
    } else {
        console.log(`📋 Found ${users.length} users:\n`);
        users.forEach(user => {
            console.log(`${user.id}. ${user.name}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Role: ${user.role}`);
            console.log(`   Department: ${user.department || 'N/A'}`);
            console.log('');
        });

        // Test password for HOD IT
        db.get("SELECT password FROM users WHERE email = ?", ['hod.it@adityatekkali.edu.in'], (err, user) => {
            if (err) {
                console.error('❌ Error checking HOD IT:', err);
            } else if (user) {
                console.log('🔐 Testing password for hod.it@adityatekkali.edu.in...');
                const isValid = bcrypt.compareSync(require('./config/seedPassword'), user.password);
                console.log(`   SEED_PASSWORD is: ${isValid ? '✅ VALID' : '❌ INVALID'}`);
            } else {
                console.log('❌ HOD IT account not found!');
            }

            db.close();
        });
    }
});
