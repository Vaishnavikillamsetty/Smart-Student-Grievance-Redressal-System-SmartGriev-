const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { authenticateToken, isAdmin } = require('../middleware/auth');

// Student routes
router.post('/', authenticateToken, feedbackController.submitFeedback);

// Admin routes
router.get('/all', authenticateToken, isAdmin, feedbackController.getAllFeedback);
router.get('/stats', authenticateToken, isAdmin, feedbackController.getFeedbackStats);

module.exports = router;
