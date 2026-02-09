const bcrypt = require('bcryptjs');
const db = require('./config/database');

/**
 * CREATE ADMIN ACCOUNT
 * 
 * This script creates the admin account in the database
 * Email: admin@smartgriev.com
 * Password: admin123 (or whatever you set below)
 */

async function createAdminAccount() {
    try {
        console.log('👤 Creating admin account...\n');

        // Admin details
        const adminEmail = 'admin@smartgriev.com';
        const adminPassword = 'admin123';  // ← Change if you want different password
        const adminName = 'System Admin';

        // Check if admin already exists
        const [existingAdmin] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [adminEmail]
        );

        if (existingAdmin.length > 0) {
            console.log('⚠️  Admin account already exists!');
            console.log('📧 Email:', adminEmail);
            console.log('\n💡 If you want to change the password, use changeAdminPassword.js');
            process.exit(0);
        }

        // Hash password
        console.log('🔐 Hashing password...');
        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        // Insert admin into database
        console.log('💾 Creating admin in database...');
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role, roll_number) VALUES (?, ?, ?, ?, ?)',
            [adminName, adminEmail, hashedPassword, 'admin', null]
        );

        console.log('\n✅ SUCCESS! Admin account created!\n');
        console.log('═══════════════════════════════════════');
        console.log('📝 ADMIN LOGIN CREDENTIALS');
        console.log('═══════════════════════════════════════');
        console.log('Email:    ', adminEmail);
        console.log('Password: ', adminPassword);
        console.log('Role:     ', 'admin');
        console.log('User ID:  ', result.insertId);
        console.log('═══════════════════════════════════════\n');
        console.log('🎯 You can now login at: http://localhost:3000\n');

        process.exit(0);

    } catch (error) {
        console.error('\n❌ Error creating admin:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

// Run the script
createAdminAccount();
