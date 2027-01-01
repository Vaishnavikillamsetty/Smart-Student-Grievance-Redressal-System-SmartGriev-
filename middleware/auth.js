const jwt = require('jsonwebtoken');
const JWT_SECRET = require('../config/jwt');

/**
 * Middleware to verify JWT token
 */
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

/**
 * Middleware to check if user is admin
 */
const isAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
        return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    next();
};

/**
 * Middleware to check if user is student
 */
const isStudent = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    if (req.user.role !== 'student') {
        return res.status(403).json({ error: 'Access denied. Students only.' });
    }

    next();
};

/**
 * Middleware to authorize specific roles
 * Usage: authorizeRoles('admin', 'student')
 */
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Forbidden. You do not have permission to access this resource.'
            });
        }

        next();
    };
};

// Export with multiple names for compatibility
module.exports = {
    verifyToken,
    authenticateToken: verifyToken,  // Alias
    authorizeRoles,
    isAdmin,
    isStudent
};
