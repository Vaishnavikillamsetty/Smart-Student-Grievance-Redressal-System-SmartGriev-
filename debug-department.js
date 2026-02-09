// Debug department matching
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'smartgriev_new.db');
const db = new sqlite3.Database(dbPath);

console.log('🔍 Debugging department matching...\n');

// Check HOD IT user
db.get("SELECT id, name, email, department FROM users WHERE email = 'hod.it@adityatekkali.edu.in'", (err, hod) => {
    if (err) {
        console.error('❌ Error:', err);
    } else if (!hod) {
        console.log('❌ HOD IT account not found!');
    } else {
        console.log('✅ HOD IT Account:');
        console.log(`   Name: ${hod.name}`);
        console.log(`   Email: ${hod.email}`);
        console.log(`   Department: "${hod.department}"`);
        console.log('');

        // Check grievances with matching department
        db.all("SELECT id, category, department FROM grievances WHERE department = ?", [hod.department], (err, grievances) => {
            if (err) {
                console.error('❌ Error fetching grievances:', err);
            } else {
                console.log(`📋 Grievances matching department "${hod.department}":`);
                console.log(`   Found: ${grievances.length} grievances\n`);

                if (grievances.length === 0) {
                    console.log('❌ NO MATCHING GRIEVANCES!');
                    console.log('\nℹ️  Checking all grievances to find the issue...\n');

                    db.all("SELECT id, category, department FROM grievances", (err, allGrievances) => {
                        if (err) {
                            console.error('❌ Error:', err);
                        } else {
                            console.log(`📋 All grievances in database (${allGrievances.length} total):\n`);
                            allGrievances.forEach(g => {
                                console.log(`   #${g.id}: ${g.category}`);
                                console.log(`   Department: "${g.department}" (length: ${g.department ? g.department.length : 0})`);
                                console.log(`   Match with HOD dept? ${g.department === hod.department ? 'YES ✅' : 'NO ❌'}`);
                                console.log('');
                            });
                        }
                        db.close();
                    });
                } else {
                    grievances.forEach(g => {
                        console.log(`   ✅ #${g.id}: ${g.category}`);
                    });
                    db.close();
                }
            }
        });
    }
});
