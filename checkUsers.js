const db = require('./config/database');

/**
 * CHECK ALL USERS IN DATABASE
 * 
 * This script shows all users (students and admin) in the database
 */

async function checkAllUsers() {
    try {
        console.log('\n📊 CHECKING ALL USERS IN DATABASE...\n');

        // Get all users
        const [users] = await db.query(
            'SELECT id, name, email, role, roll_number, created_at FROM users ORDER BY id'
        );

        if (users.length === 0) {
            console.log('⚠️  No users found in database!');
            console.log('💡 You need to register users or create admin account\n');
            process.exit(0);
        }

        console.log('═══════════════════════════════════════════════════════════════════');
        console.log(`Found ${users.length} user(s) in database:`);
        console.log('═══════════════════════════════════════════════════════════════════\n');

        users.forEach((user, index) => {
            console.log(`${index + 1}. ${user.role.toUpperCase()}`);
            console.log(`   ID:          ${user.id}`);
            console.log(`   Name:        ${user.name}`);
            console.log(`   Email:       ${user.email}`);
            console.log(`   Roll Number: ${user.roll_number || 'N/A'}`);
            console.log(`   Created:     ${user.created_at}`);
            console.log('');
        });

        // Count by role
        const adminCount = users.filter(u => u.role === 'admin').length;
        const studentCount = users.filter(u => u.role === 'student').length;

        console.log('═══════════════════════════════════════════════════════════════════');
        console.log(`Total: ${users.length} users (${adminCount} admin, ${studentCount} students)`);
        console.log('═══════════════════════════════════════════════════════════════════\n');

        // Check if admin exists
        const hasAdmin = users.some(u => u.email === 'admin@smartgriev.com');
        if (hasAdmin) {
            console.log('✅ Admin account (admin@smartgriev.com) exists!');
        } else {
            console.log('⚠️  Admin account (admin@smartgriev.com) NOT found!');
            console.log('💡 Run: node createAdmin.js to create admin account\n');
        }

        process.exit(0);

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        process.exit(1);
    }
}

// Run the script
checkAllUsers();
