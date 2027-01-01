const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function setupDatabase() {
    let connection;

    try {
        // Connect to MySQL without database
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });

        console.log('✅ Connected to MySQL');

        // Create database
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'smartgriev'}`);
        console.log('✅ Database created');

        // Use database
        await connection.query(`USE ${process.env.DB_NAME || 'smartgriev'}`);

        // Create users table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('student', 'admin') DEFAULT 'student',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Users table created');

        // Create grievances table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS grievances (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT,
                category ENUM('Academic', 'Hostel', 'Infrastructure', 'Safety', 'Administration') NOT NULL,
                description TEXT NOT NULL,
                image_url VARCHAR(500),
                priority ENUM('LOW', 'MEDIUM', 'HIGH') DEFAULT 'LOW',
                status ENUM('PENDING', 'IN_PROGRESS', 'RESOLVED', 'OVERDUE') DEFAULT 'PENDING',
                assigned_department VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                deadline TIMESTAMP,
                is_anonymous BOOLEAN DEFAULT FALSE,
                escalation_level ENUM('Department', 'HOD', 'Principal') DEFAULT 'Department',
                FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        console.log('✅ Grievances table created');

        // Create feedback table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS feedback (
                id INT AUTO_INCREMENT PRIMARY KEY,
                grievance_id INT NOT NULL,
                rating INT CHECK (rating BETWEEN 1 AND 5),
                comment TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (grievance_id) REFERENCES grievances(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ Feedback table created');

        // Create default admin user
        const adminPassword = await bcrypt.hash(require('./config/seedPassword'), 10);
        await connection.query(`
            INSERT INTO users (name, email, password, role) 
            VALUES ('Admin User', 'admin@smartgriev.com', ?, 'admin')
            ON DUPLICATE KEY UPDATE email=email
        `, [adminPassword]);
        console.log('✅ Default admin user created');
        console.log('   Email: admin@smartgriev.com');
        console.log('   Password: the SEED_PASSWORD value from .env');

        // Create sample student user
        const studentPassword = await bcrypt.hash(require('./config/seedPassword'), 10);
        await connection.query(`
            INSERT INTO users (name, email, password, role) 
            VALUES ('Test Student', 'student@test.com', ?, 'student')
            ON DUPLICATE KEY UPDATE email=email
        `, [studentPassword]);
        console.log('✅ Sample student user created');
        console.log('   Email: student@test.com');
        console.log('   Password: the SEED_PASSWORD value from .env');

        console.log('\n🎉 Database setup completed successfully!');
        console.log('\nYou can now run: node server.js');

    } catch (error) {
        console.error('❌ Database setup failed:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

setupDatabase();
