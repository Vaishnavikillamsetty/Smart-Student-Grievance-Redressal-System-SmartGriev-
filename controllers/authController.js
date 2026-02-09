const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

/**
 * REGISTER NEW USER
 * POST /api/auth/register
 * 
 * VALIDATION ORDER:
 * 1. Check all required fields
 * 2. Validate email domain (@adityatekkali.edu.in)
 * 3. Check if email already exists
 * 4. Validate password length (min 6 characters)
 * 5. Validate password === confirmPassword
 * 6. Hash password
 * 7. Insert into database
 */
exports.register = async (req, res) => {
    try {
        const { name, roll_number, email, department, password, confirmPassword, role } = req.body;

        console.log('📝 Registration attempt:', { name, roll_number, email, department, role });

        // ✅ STEP 1: Check all required fields
        if (!name || !email || !password) {
            console.log('❌ Validation failed: Missing fields');
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // ✅ STEP 1.5: Check department for students
        if (role !== 'admin' && role !== 'super_admin' && !department) {
            console.log('❌ Validation failed: Missing department');
            return res.status(400).json({
                success: false,
                message: 'Department is required for students'
            });
        }

        // ✅ STEP 2: STRICT COLLEGE EMAIL VALIDATION
        // Only allow @adityatekkali.edu.in emails for students
        // Admin can use admin@smartgriev.com
        const isAdminRole = role === 'admin';
        const isCollegeEmail = email.toLowerCase().endsWith('@adityatekkali.edu.in');
        const isAdminEmail = email.toLowerCase() === 'admin@smartgriev.com';

        console.log('🔍 Email validation:', { isAdminRole, isCollegeEmail, isAdminEmail });

        // Reject non-college emails for students
        if (!isAdminRole && !isCollegeEmail) {
            console.log('❌ Email validation failed: Not a college email');
            return res.status(400).json({
                success: false,
                message: 'Only Aditya Tekkali college email IDs are allowed (@adityatekkali.edu.in)'
            });
        }

        // Reject non-admin emails for admin role
        if (isAdminRole && !isAdminEmail) {
            console.log('❌ Email validation failed: Invalid admin email');
            return res.status(400).json({
                success: false,
                message: 'Invalid admin email. Use admin@smartgriev.com'
            });
        }

        // ✅ STEP 3: Check if email already exists
        console.log('🔍 Checking if user exists...');
        const [existingUser] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser.length > 0) {
            console.log('❌ User already exists:', email);
            return res.status(400).json({
                success: false,
                message: 'Email already registered. Please login instead.'
            });
        }

        // ✅ STEP 4: Password length validation
        if (password.length < 6) {
            console.log('❌ Password too short');
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        // ✅ STEP 5: Confirm password validation (backend double-check)
        if (confirmPassword && password !== confirmPassword) {
            console.log('❌ Passwords do not match');
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match'
            });
        }

        // ✅ STEP 6: Hash password
        console.log('🔐 Hashing password...');
        const hashedPassword = await bcrypt.hash(password, 10);

        // ✅ STEP 7: Insert user into database
        console.log('💾 Inserting user into database...');
        const [result] = await db.query(
            'INSERT INTO users (name, roll_number, email, department, password, role, active_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, roll_number || null, email, department || null, hashedPassword, role || 'student', 1]
        );

        console.log('✅ User registered successfully:', result.insertId);

        // ✅ SUCCESS RESPONSE
        res.status(201).json({
            success: true,
            message: 'Registration successful! Please login.',
            userId: result.insertId
        });

    } catch (error) {
        console.error('❌ Register error:', error);

        // Show detailed error message
        let errorMessage = 'Registration failed. Please try again.';

        // Check for specific SQLite errors
        if (error.message && error.message.includes('UNIQUE constraint failed')) {
            errorMessage = 'Email already registered. Please login instead.';
        } else if (error.message) {
            errorMessage = error.message;
        }

        res.status(500).json({
            success: false,
            message: errorMessage
        });
    }
};

/**
 * LOGIN USER
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find user
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const user = users[0];

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, department: user.department },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
};

/**
 * GET CURRENT USER
 * GET /api/auth/me
 */
exports.getCurrentUser = async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT id, name, email, roll_number, role FROM users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user: users[0] });

    } catch (error) {
        console.error('Get current user error:', error);
        res.status(500).json({ error: 'Failed to get user' });
    }
};

/**
 * GET ALL USERS (Admin Only)
 * GET /api/auth/users
 */
exports.getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query(`
            SELECT 
                id, 
                name, 
                email, 
                roll_number, 
                department, 
                role, 
                created_at
            FROM users
            ORDER BY created_at DESC
        `);

        res.json({ users });

    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ error: 'Failed to get users' });
    }
};

/**
 * UPDATE USER PASSWORD (Admin Only)
 * PUT /api/auth/users/:id/password
 */
exports.updateUserPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({
                error: 'Password must be at least 6 characters long'
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await db.query(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, id]
        );

        res.json({ message: 'Password updated successfully' });

    } catch (error) {
        console.error('Update password error:', error);
        res.status(500).json({ error: 'Failed to update password' });
    }
};

/**
 * DELETE USER (Admin Only)
 * DELETE /api/auth/users/:id
 */
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Prevent deleting yourself
        if (parseInt(id) === req.user.id) {
            return res.status(400).json({
                error: 'Cannot delete your own account'
            });
        }

        // Delete user
        await db.query('DELETE FROM users WHERE id = ?', [id]);

        res.json({ message: 'User deleted successfully' });

    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
};
