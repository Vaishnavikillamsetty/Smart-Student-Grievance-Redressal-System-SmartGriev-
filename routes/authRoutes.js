const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');

const guessLimit = rateLimit({ max: 20, minutes: 15, message: 'Too many attempts. Please wait 15 minutes and try again.' });

// Public routes
router.post('/register', guessLimit, authController.register);
router.post('/login', guessLimit, authController.login);

// Protected routes
router.get('/me', authenticateToken, authController.getCurrentUser);

// Admin-only routes for user management
const { isAdmin } = require('../middleware/auth');
router.get('/users', authenticateToken, isAdmin, authController.getAllUsers);
router.put('/users/:id/password', authenticateToken, isAdmin, authController.updateUserPassword);
router.delete('/users/:id', authenticateToken, isAdmin, authController.deleteUser);

module.exports = router;
