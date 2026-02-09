const db = require('../config/database');

/**
 * SUBMIT FEEDBACK FOR RESOLVED GRIEVANCE
 * POST /api/feedback
 */
exports.submitFeedback = async (req, res) => {
    try {
        const { grievance_id, rating, comment } = req.body;

        // Validation
        if (!grievance_id || !rating) {
            return res.status(400).json({ error: 'Grievance ID and rating are required' });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        // Check if grievance exists and is resolved
        const [grievances] = await db.query(
            'SELECT * FROM grievances WHERE id = ? AND student_id = ?',
            [grievance_id, req.user.id]
        );

        if (grievances.length === 0) {
            return res.status(404).json({ error: 'Grievance not found' });
        }

        if (grievances[0].status !== 'RESOLVED') {
            return res.status(400).json({ error: 'Can only provide feedback for resolved grievances' });
        }

        // Check if feedback already exists
        const [existingFeedback] = await db.query(
            'SELECT id FROM feedback WHERE grievance_id = ?',
            [grievance_id]
        );

        if (existingFeedback.length > 0) {
            return res.status(400).json({ error: 'Feedback already submitted for this grievance' });
        }

        // Insert feedback
        const [result] = await db.query(
            'INSERT INTO feedback (grievance_id, rating, comment) VALUES (?, ?, ?)',
            [grievance_id, rating, comment || null]
        );

        res.status(201).json({
            message: 'Feedback submitted successfully',
            feedbackId: result.insertId
        });

    } catch (error) {
        console.error('Submit feedback error:', error);
        res.status(500).json({ error: 'Failed to submit feedback' });
    }
};

/**
 * GET ALL FEEDBACK (ADMIN)
 * GET /api/feedback/all
 */
exports.getAllFeedback = async (req, res) => {
    try {
        const [feedback] = await db.query(`
            SELECT 
                f.*,
                g.category,
                g.assigned_department,
                u.name as student_name
            FROM feedback f
            JOIN grievances g ON f.grievance_id = g.id
            LEFT JOIN users u ON g.student_id = u.id
            ORDER BY f.created_at DESC
        `);

        res.json({ feedback });

    } catch (error) {
        console.error('Get all feedback error:', error);
        res.status(500).json({ error: 'Failed to fetch feedback' });
    }
};

/**
 * GET FEEDBACK STATISTICS (ADMIN)
 * GET /api/feedback/stats
 */
exports.getFeedbackStats = async (req, res) => {
    try {
        // Overall average rating
        const [avgRating] = await db.query(
            'SELECT AVG(rating) as average FROM feedback'
        );

        // Department-wise performance
        const [deptPerformance] = await db.query(`
            SELECT 
                g.assigned_department,
                COUNT(f.id) as total_feedback,
                AVG(f.rating) as avg_rating
            FROM feedback f
            JOIN grievances g ON f.grievance_id = g.id
            WHERE g.assigned_department IS NOT NULL
            GROUP BY g.assigned_department
            ORDER BY avg_rating DESC
        `);

        // Rating distribution
        const [ratingDist] = await db.query(`
            SELECT 
                rating,
                COUNT(*) as count
            FROM feedback
            GROUP BY rating
            ORDER BY rating DESC
        `);

        res.json({
            averageRating: avgRating[0].average || 0,
            departmentPerformance: deptPerformance,
            ratingDistribution: ratingDist
        });

    } catch (error) {
        console.error('Get feedback stats error:', error);
        res.status(500).json({ error: 'Failed to fetch feedback statistics' });
    }
};
