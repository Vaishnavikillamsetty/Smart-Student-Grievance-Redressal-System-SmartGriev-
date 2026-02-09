// Check grievances in database
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'smartgriev_new.db');
const db = new sqlite3.Database(dbPath);

console.log('🔍 Checking database for grievances...\n');

// Check all grievances
db.all("SELECT * FROM grievances", (err, grievances) => {
    if (err) {
        console.error('❌ Error:', err);
    } else {
        console.log(`📋 Found ${grievances.length} grievances in database:\n`);

        if (grievances.length === 0) {
            console.log('❌ NO GRIEVANCES FOUND!');
            console.log('\nℹ️  This means no student has submitted a grievance yet.');
            console.log('📝 To test the HOD dashboard:');
            console.log('   1. Login as a student (Anjali)');
            console.log('   2. Go to student dashboard');
            console.log('   3. Submit a grievance');
            console.log('   4. Then login as HOD to see it');
        } else {
            grievances.forEach((g, index) => {
                console.log(`${index + 1}. Grievance #${g.id}`);
                console.log(`   Category: ${g.category}`);
                console.log(`   Description: ${g.description.substring(0, 50)}...`);
                console.log(`   Department: ${g.department || 'NOT SET'}`);
                console.log(`   Status: ${g.status}`);
                console.log(`   Priority: ${g.priority}`);
                console.log(`   Student ID: ${g.student_id}`);
                console.log(`   Current Handler: ${g.current_handler_email || 'NOT SET'}`);
                console.log(`   Created: ${g.created_at}`);
                console.log('');
            });
        }
    }

    // Check users
    db.all("SELECT id, name, email, role, department FROM users WHERE role = 'student'", (err, students) => {
        if (err) {
            console.error('❌ Error checking students:', err);
        } else {
            console.log(`\n👥 Found ${students.length} students:\n`);
            students.forEach(s => {
                console.log(`- ${s.name} (${s.email})`);
                console.log(`  Department: ${s.department || 'NOT SET'}`);
            });
        }

        db.close();
    });
});
