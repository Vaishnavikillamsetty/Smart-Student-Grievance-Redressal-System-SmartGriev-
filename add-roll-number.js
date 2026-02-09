const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'smartgriev.db');
const db = new sqlite3.Database(dbPath);

console.log('🔄 Adding roll_number column to users table...');

db.run(`ALTER TABLE users ADD COLUMN roll_number TEXT`, (err) => {
    if (err) {
        if (err.message.includes('duplicate column')) {
            console.log('✅ Column already exists');
        } else {
            console.error('❌ Error:', err.message);
        }
    } else {
        console.log('✅ roll_number column added successfully');
    }

    // Update existing users with sample roll numbers
    db.run(`UPDATE users SET roll_number = 'ADMIN001' WHERE role = 'admin' AND roll_number IS NULL`, (err) => {
        if (err) console.error('Error updating admin:', err);
        else console.log('✅ Admin roll number updated');
    });

    db.run(`UPDATE users SET roll_number = 'STU2024001' WHERE role = 'student' AND roll_number IS NULL`, (err) => {
        if (err) console.error('Error updating student:', err);
        else console.log('✅ Student roll number updated');

        console.log('\n🎉 Migration completed!');
        db.close();
    });
});
