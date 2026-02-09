const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.get('/me', authenticateToken, authController.getCurrentUser);

// Admin-only routes for user management
const { isAdmin } = require('../middleware/auth');
router.get('/users', authenticateToken, isAdmin, authController.getAllUsers);
router.put('/users/:id/password', authenticateToken, isAdmin, authController.updateUserPassword);
router.delete('/users/:id', authenticateToken, isAdmin, authController.deleteUser);

module.exports = router;
