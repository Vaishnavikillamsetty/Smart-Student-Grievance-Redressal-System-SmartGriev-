const bcrypt = require('bcryptjs');
const db = require('./config/database');

/**
 * CHANGE ADMIN PASSWORD
 * 
 * This script updates the admin password in the database
 */

async function changeAdminPassword() {
    try {
        // NEW PASSWORD - Change this to whatever you want
        const newPassword = require('./config/seedPassword');

        console.log('🔐 Changing admin password...');
        console.log('📧 Admin email: admin@smartgriev.com');
        console.log('🔑 New password:', newPassword);

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        console.log('✅ Password hashed');

        // Update admin password in database
        const [result] = await db.query(
            'UPDATE users SET password = ? WHERE email = ?',
            [hashedPassword, 'admin@smartgriev.com']
        );

        if (result.affectedRows > 0) {
            console.log('\n✅ SUCCESS! Admin password changed!');
            console.log('\n📝 New Login Credentials:');
            console.log('   Email: admin@smartgriev.com');
            console.log('   Password:', newPassword);
            console.log('\n🎯 You can now login with the new password!');
        } else {
            console.log('\n⚠️ Admin user not found in database');
            console.log('💡 You may need to register the admin first');
        }

        process.exit(0);

    } catch (error) {
        console.error('\n❌ Error changing password:', error.message);
        process.exit(1);
    }
}

// Run the script
changeAdminPassword();
