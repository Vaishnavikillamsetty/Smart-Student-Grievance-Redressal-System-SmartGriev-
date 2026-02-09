const db = require('../config/database');
const { assignPriority, isOverdue, getEscalationLevel } = require('../utils/priorityEngine');
const { analyzePriorityWithAI, detectPriorityWithKeywords } = require('../services/aiPriorityService');

/**
 * CREATE NEW GRIEVANCE
 * POST /api/grievances
 * 
 * NOW WITH AI-POWERED PRIORITY DETECTION! 🤖
 */
exports.createGrievance = async (req, res) => {
    try {
        const { category, description, is_anonymous } = req.body;

        // CRITICAL FIX: Properly handle anonymous flag
        // Convert string "true"/"false" to boolean
        const isAnonymous = is_anonymous === true || is_anonymous === 'true';

        // CRITICAL FIX: Set student_id correctly
        // If anonymous: student_id = NULL
        // If NOT anonymous: student_id = logged-in user's ID
        const student_id = isAnonymous ? null : req.user.id;

        // Validation
        if (!category || !description) {
            return res.status(400).json({ error: 'Category and description are required' });
        }

        // Get image URL if uploaded
        const image_url = req.file ? `/uploads/${req.file.filename}` : null;

        // 🤖 AI-POWERED PRIORITY DETECTION WITH FALLBACK
        console.log('🤖 Using AI to analyze grievance priority...');

        let aiAnalysis;
        try {
            // Try AI analysis first
            aiAnalysis = await analyzePriorityWithAI(category, description);
            console.log('✅ AI Analysis Successful:', aiAnalysis.priority);
        } catch (aiError) {
            // If AI fails, use keyword-based fallback
            console.log('⚠️ AI failed, using fallback:', aiError.message);
            aiAnalysis = detectPriorityWithKeywords(category, description);
            console.log('✅ Fallback Analysis Complete:', aiAnalysis.priority);
        }

        console.log('📊 Final Analysis:', {
            priority: aiAnalysis.priority,
            deadline: aiAnalysis.deadline,
            reasoning: aiAnalysis.reasoning,
            ai_powered: aiAnalysis.ai_powered
        });

        // Insert grievance with AI-detected priority
        const [result] = await db.query(
            `INSERT INTO grievances 
            (student_id, category, description, image_url, priority, deadline, is_anonymous) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                student_id,                 // NULL if anonymous, user ID if not
                category,
                description,
                image_url,
                aiAnalysis.priority,        // 🤖 AI-detected priority
                aiAnalysis.deadline,        // 🤖 AI-calculated deadline
                isAnonymous ? 1 : 0         // SQLite uses 1/0 for boolean
            ]
        );

        res.status(201).json({
            message: 'Grievance submitted successfully',
            grievanceId: result.insertId,
            priority: aiAnalysis.priority,
            deadline: aiAnalysis.deadline,
            ai_analysis: {
                reasoning: aiAnalysis.reasoning,
                urgency_score: aiAnalysis.urgency_score || 5,
                detected_keywords: aiAnalysis.detected_keywords || [],
                ai_powered: aiAnalysis.ai_powered
            }
        });

    } catch (error) {
        console.error('❌ Create grievance error:', error);
        console.error('Stack trace:', error.stack);
        res.status(500).json({
            error: 'Failed to submit grievance',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * GET ALL GRIEVANCES (ADMIN)
 * GET /api/grievances/all
 */
exports.getAllGrievances = async (req, res) => {
    try {
        const [grievances] = await db.query(`
            SELECT 
                g.*,
                CASE 
                    WHEN g.is_anonymous = 1 THEN 'Anonymous'
                    ELSE u.name
                END as student_name,
                CASE 
                    WHEN g.is_anonymous = 1 THEN 'Anonymous'
                    ELSE u.roll_number
                END as student_roll_number,
                CASE 
                    WHEN g.is_anonymous = 1 THEN 'hidden@anonymous.com'
                    ELSE u.email
                END as student_email,
                CASE 
                    WHEN g.status != 'RESOLVED' AND datetime(g.deadline) < datetime('now') THEN 'OVERDUE'
                    ELSE g.status
                END as computed_status
            FROM grievances g
            LEFT JOIN users u ON g.student_id = u.id
            ORDER BY 
                CASE g.priority
                    WHEN 'HIGH' THEN 1
                    WHEN 'MEDIUM' THEN 2
                    WHEN 'LOW' THEN 3
                END,
                g.created_at DESC
        `);

        // Update overdue grievances and escalation levels
        for (let grievance of grievances) {
            if (isOverdue(grievance.deadline, grievance.status)) {
                const escalationLevel = getEscalationLevel(grievance.deadline);

                await db.query(
                    'UPDATE grievances SET status = ?, escalation_level = ? WHERE id = ?',
                    ['OVERDUE', escalationLevel, grievance.id]
                );

                grievance.status = 'OVERDUE';
                grievance.escalation_level = escalationLevel;
            }
        }

        res.json({ grievances });

    } catch (error) {
        console.error('Get all grievances error:', error);
        res.status(500).json({ error: 'Failed to fetch grievances' });
    }
};

/**
 * GET STUDENT'S GRIEVANCES
 * GET /api/grievances/my
 * 
 * IMPORTANT: Only returns NON-ANONYMOUS grievances submitted by this student
 * Anonymous grievances (student_id = NULL) will NOT appear here
 */
exports.getMyGrievances = async (req, res) => {
    try {
        // Fetch only grievances where student_id matches logged-in user
        // This automatically EXCLUDES anonymous grievances (student_id = NULL)
        const [grievances] = await db.query(`
            SELECT 
                *,
                CASE 
                    WHEN status != 'RESOLVED' AND datetime(deadline) < datetime('now') THEN 'OVERDUE'
                    ELSE status
                END as computed_status
            FROM grievances
            WHERE student_id = ?
            ORDER BY created_at DESC
        `, [req.user.id]);

        res.json({ grievances });

    } catch (error) {
        console.error('Get my grievances error:', error);
        res.status(500).json({ error: 'Failed to fetch grievances' });
    }
};

/**
 * GET DASHBOARD STATISTICS (ADMIN)
 * GET /api/grievances/stats
 */
exports.getStatistics = async (req, res) => {
    try {
        // Total grievances
        const [totalResult] = await db.query('SELECT COUNT(*) as total FROM grievances');

        // High priority
        const [highPriorityResult] = await db.query(
            'SELECT COUNT(*) as count FROM grievances WHERE priority = "HIGH"'
        );

        // Overdue grievances
        const [overdueResult] = await db.query(`
            SELECT COUNT(*) as count 
            FROM grievances 
            WHERE status != 'RESOLVED' AND datetime(deadline) < datetime('now')
        `);

        // Pending grievances
        const [pendingResult] = await db.query(
            'SELECT COUNT(*) as count FROM grievances WHERE status = "PENDING"'
        );

        // In progress
        const [inProgressResult] = await db.query(
            'SELECT COUNT(*) as count FROM grievances WHERE status = "IN_PROGRESS"'
        );

        // Resolved
        const [resolvedResult] = await db.query(
            'SELECT COUNT(*) as count FROM grievances WHERE status = "RESOLVED"'
        );

        res.json({
            total: totalResult[0].total,
            highPriority: highPriorityResult[0].count,
            overdue: overdueResult[0].count,
            pending: pendingResult[0].count,
            inProgress: inProgressResult[0].count,
            resolved: resolvedResult[0].count
        });

    } catch (error) {
        console.error('Get statistics error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
};

/**
 * UPDATE GRIEVANCE STATUS (ADMIN)
 * PUT /api/grievances/:id/status
 */
exports.updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, assigned_department } = req.body;

        const updateFields = [];
        const updateValues = [];

        if (status) {
            updateFields.push('status = ?');
            updateValues.push(status);
        }

        if (assigned_department) {
            updateFields.push('assigned_department = ?');
            updateValues.push(assigned_department);
        }

        if (updateFields.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        updateValues.push(id);

        await db.query(
            `UPDATE grievances SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues
        );

        res.json({ message: 'Grievance updated successfully' });

    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({ error: 'Failed to update grievance' });
    }
};

/**
 * RESOLVE GRIEVANCE (ADMIN)
 * PUT /api/grievances/:id/resolve
 */
exports.resolveGrievance = async (req, res) => {
    try {
        const { id } = req.params;

        await db.query(
            'UPDATE grievances SET status = ? WHERE id = ?',
            ['RESOLVED', id]
        );

        res.json({ message: 'Grievance resolved successfully' });

    } catch (error) {
        console.error('Resolve grievance error:', error);
        res.status(500).json({ error: 'Failed to resolve grievance' });
    }
};
