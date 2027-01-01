const db = require('../config/database');
const { assignPriority, isOverdue, getEscalationLevel } = require('../utils/priorityEngine');
const { analyzePriorityWithAI, detectPriorityWithKeywords } = require('../services/aiPriorityService');

/** Students see this entry as the resolution of their grievance. */
const logResolved = (grievanceId, user, remarks) => db.query(
    `INSERT INTO grievance_history (grievance_id, action, performed_by, performed_by_role, remarks)
     VALUES (?, 'RESOLVED', ?, ?, ?)`,
    [grievanceId, user.email, user.role, remarks || 'Marked as resolved']
);

/**
 * Finds a grievance this person is allowed to work on, or sends the error and returns null.
 * Admins can open all of them, HODs their department's, the principal those that reached them,
 * and domain admins the ones assigned to them.
 */
const findForStaff = async (req, res) => {
    const [[grievance]] = await db.query('SELECT * FROM grievances WHERE id = ?', [req.params.id]);
    if (!grievance) {
        res.status(404).json({ error: 'Grievance not found' });
        return null;
    }

    const { role, email, id } = req.user;
    let allowed = role === 'admin' || role === 'super_admin';
    if (role === 'principal') allowed = grievance.current_handler_role === 'principal' || Boolean(grievance.assigned_domain);
    if (role === 'domain_admin') allowed = grievance.current_handler_email === email;
    if (role === 'department_admin') {
        const [[user]] = await db.query('SELECT department FROM users WHERE id = ?', [id]);
        allowed = Boolean(user?.department) && user.department === grievance.department;
    }

    if (!allowed) {
        res.status(403).json({ error: 'This grievance is not assigned to you' });
        return null;
    }
    return grievance;
};

/**
 * CREATE NEW GRIEVANCE
 * POST /api/grievances
 * 
 * NOW WITH AI-POWERED PRIORITY DETECTION! 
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

        // AI-POWERED PRIORITY DETECTION WITH FALLBACK
        console.log('Using AI to analyze grievance priority...');

        let aiAnalysis;
        try {
            // Try AI analysis first
            aiAnalysis = await analyzePriorityWithAI(category, description);
            console.log('AI Analysis Successful:', aiAnalysis.priority);
        } catch (aiError) {
            // If AI fails, use keyword-based fallback
            console.log('AI failed, using fallback:', aiError.message);
            aiAnalysis = detectPriorityWithKeywords(category, description);
            console.log('Fallback Analysis Complete:', aiAnalysis.priority);
        }

        console.log('Final Analysis:', {
            priority: aiAnalysis.priority,
            deadline: aiAnalysis.deadline,
            reasoning: aiAnalysis.reasoning,
            ai_powered: aiAnalysis.ai_powered
        });

        // ========================================
        // NEW: Get student's department and route to HOD
        // ========================================
        let studentDepartment = null;
        let currentHandlerEmail = null;
        let handlerRole = 'department_admin';

        if (!isAnonymous) {
            const [student] = await db.query(
                'SELECT department FROM users WHERE id = ?',
                [req.user.id]
            );

            if (student && student[0] && student[0].department) {
                studentDepartment = student[0].department;

                // Get department's HOD email
                const [dept] = await db.query(
                    'SELECT hod_email FROM departments WHERE code = ?',
                    [studentDepartment]
                );

                if (dept && dept[0] && dept[0].hod_email) {
                    currentHandlerEmail = dept[0].hod_email;
                }
            }
        }

        // Without a department there is no HOD to read it, so it goes straight to the principal
        if (!currentHandlerEmail) {
            const [[principal]] = await db.query("SELECT email FROM users WHERE role = 'principal' LIMIT 1");
            handlerRole = 'principal';
            currentHandlerEmail = principal?.email || null;
        }

        // Insert grievance with AI-detected priority AND hierarchical routing
        const [result] = await db.query(
            `INSERT INTO grievances 
            (student_id, category, description, image_url, priority, deadline, is_anonymous,
             department, current_handler_role, current_handler_email) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                student_id,                 // NULL if anonymous, user ID if not
                category,
                description,
                image_url,
                aiAnalysis.priority,        // AI-detected priority
                aiAnalysis.deadline,        // AI-calculated deadline
                isAnonymous ? 1 : 0,        // SQLite uses 1/0 for boolean
                studentDepartment,          // NEW: Student's department
                handlerRole,
                currentHandlerEmail         // NEW: HOD's email
            ]
        );

        const grievanceId = result.insertId;

        // NEW: Log in grievance history
        await db.query(
            `INSERT INTO grievance_history 
            (grievance_id, action, performed_by, performed_by_role, remarks) 
            VALUES (?, ?, ?, ?, ?)`,
            [
                grievanceId,
                'SUBMITTED',
                isAnonymous ? 'Anonymous' : req.user.email, // staff can read this entry
                'student',
                `Grievance submitted${studentDepartment ? ' to ' + studentDepartment + ' department' : ''}`
            ]
        );

        res.status(201).json({
            message: 'Grievance submitted successfully',
            grievanceId: result.insertId,
            priority: aiAnalysis.priority,
            deadline: aiAnalysis.deadline,
            reason: aiAnalysis.reasoning,
            ai_analysis: {
                reasoning: aiAnalysis.reasoning,
                urgency_score: aiAnalysis.urgency_score || 5,
                detected_keywords: aiAnalysis.detected_keywords || [],
                ai_powered: aiAnalysis.ai_powered
            }
        });

    } catch (error) {
        console.error('Create grievance error:', error);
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
                    WHEN UPPER(g.status) != 'RESOLVED' AND datetime(g.deadline) < datetime('now') THEN 'OVERDUE'
                    ELSE g.status
                END as computed_status
            FROM grievances g
            LEFT JOIN users u ON g.student_id = u.id
            ORDER BY 
                CASE UPPER(g.priority)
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

exports.getMyGrievances = async (req, res) => {
    try {
        // Fetch only grievances where student_id matches logged-in user
        // This automatically EXCLUDES anonymous grievances (student_id = NULL)
        const [grievances] = await db.query(`
            SELECT 
                g.*,
                CASE 
                    WHEN UPPER(g.status) != 'RESOLVED' AND datetime(g.deadline) < datetime('now') THEN 'OVERDUE'
                    ELSE g.status
                END as computed_status,
                (SELECT remarks FROM grievance_history h WHERE h.grievance_id = g.id AND h.action = 'RESOLVED'
                    ORDER BY h.id DESC LIMIT 1) as resolution,
                (SELECT created_at FROM grievance_history h WHERE h.grievance_id = g.id AND h.action = 'RESOLVED'
                    ORDER BY h.id DESC LIMIT 1) as resolved_at,
                EXISTS (SELECT 1 FROM feedback f WHERE f.grievance_id = g.id) as has_feedback
            FROM grievances g
            WHERE g.student_id = ?
            ORDER BY g.created_at DESC
        `, [req.user.id]);

        res.json({ grievances });

    } catch (error) {
        console.error('Get my grievances error:', error);
        res.status(500).json({ error: 'Failed to fetch grievances' });
    }
};

/**
 * GET DEPARTMENT GRIEVANCES (HOD)
 * GET /api/grievances/department
 * Returns all grievances assigned to the HOD's department
 */
exports.getDepartmentGrievances = async (req, res) => {
    try {
        // Get user's department
        const [user] = await db.query(
            'SELECT department FROM users WHERE id = ?',
            [req.user.id]
        );

        if (!user || !user[0] || !user[0].department) {
            return res.status(400).json({ error: 'Department not found for user' });
        }

        const userDepartment = user[0].department;

        // Fetch grievances for this department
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
                END as student_email
            FROM grievances g
            LEFT JOIN users u ON g.student_id = u.id
            WHERE g.department = ?
            ORDER BY 
                CASE UPPER(g.priority)
                    WHEN 'HIGH' THEN 1
                    WHEN 'MEDIUM' THEN 2
                    WHEN 'LOW' THEN 3
                END,
                g.created_at DESC
        `, [userDepartment]);

        // Get statistics
        // These dashboards use lowercase status names
        grievances.forEach(g => { g.status = g.status.toLowerCase(); });

        const total = grievances.length;
        const pending = grievances.filter(g => g.status === 'pending').length;
        const forwarded = grievances.filter(g => g.forwarded_by !== null).length;
        const resolved = grievances.filter(g => g.status === 'resolved').length;

        res.json({
            grievances,
            stats: {
                total,
                pending,
                forwarded,
                resolved
            },
            department: userDepartment
        });

    } catch (error) {
        console.error('Get department grievances error:', error);
        res.status(500).json({ error: 'Failed to fetch department grievances' });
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
            WHERE UPPER(status) != 'RESOLVED' AND datetime(deadline) < datetime('now')
        `);

        // Pending grievances
        const [pendingResult] = await db.query(
            'SELECT COUNT(*) as count FROM grievances WHERE UPPER(status) = "PENDING"'
        );

        // In progress
        const [inProgressResult] = await db.query(
            'SELECT COUNT(*) as count FROM grievances WHERE UPPER(status) = "IN_PROGRESS"'
        );

        // Resolved
        const [resolvedResult] = await db.query(
            'SELECT COUNT(*) as count FROM grievances WHERE UPPER(status) = "RESOLVED"'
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
        const { assigned_department } = req.body;
        const status = req.body.status && String(req.body.status).toUpperCase();
        if (!await findForStaff(req, res)) return;

        if (status && !['PENDING', 'IN_PROGRESS', 'RESOLVED'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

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

        if (status === 'RESOLVED') await logResolved(id, req.user, String(req.body.remarks || '').trim());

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
        if (!await findForStaff(req, res)) return;

        await db.query(
            'UPDATE grievances SET status = ? WHERE id = ?',
            ['RESOLVED', id]
        );

        await logResolved(id, req.user);

        res.json({ message: 'Grievance resolved successfully' });

    } catch (error) {
        console.error('Resolve grievance error:', error);
        res.status(500).json({ error: 'Failed to resolve grievance' });
    }
};

/**
 * FORWARD GRIEVANCE (HOD)
 * POST /api/grievances/:id/forward
 * Forward a grievance to Principal or Domain Admin
 */
exports.forwardGrievance = async (req, res) => {
    try {
        const { id } = req.params;
        const { forwardTo, remarks } = req.body;

        if (!forwardTo) {
            return res.status(400).json({ error: 'Recipient email is required' });
        }

        if (!await findForStaff(req, res)) return;

        // Only real staff accounts can receive a grievance
        const [[recipient]] = await db.query('SELECT email, role FROM users WHERE email = ?', [String(forwardTo)]);
        if (!recipient || !['principal', 'domain_admin', 'department_admin'].includes(recipient.role)) {
            return res.status(400).json({ error: 'That person cannot receive grievances' });
        }
        const assignedDomain = recipient.role === 'domain_admin' ? recipient.email.split('.')[0] : null;

        // Update grievance with new handler
        await db.query(
            `UPDATE grievances 
             SET current_handler_role = ?, 
                 current_handler_email = ?,
                 forwarded_by = ?,
                 assigned_domain = COALESCE(?, assigned_domain),
                 forwarded_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [recipient.role, recipient.email, req.user.email, assignedDomain, id]
        );

        // Log in grievance history
        await db.query(
            `INSERT INTO grievance_history 
             (grievance_id, action, performed_by, performed_by_role, remarks) 
             VALUES (?, ?, ?, ?, ?)`,
            [
                id,
                'FORWARDED',
                req.user.email,
                req.user.role,
                remarks || `Forwarded to ${forwardTo}`
            ]
        );

        res.json({
            message: 'Grievance forwarded successfully',
            forwardedTo: forwardTo
        });

    } catch (error) {
        console.error('Forward grievance error:', error);
        res.status(500).json({ error: 'Failed to forward grievance' });
    }
};

/**
 * GET PRINCIPAL GRIEVANCES
 * GET /api/grievances/principal
 * Returns all grievances forwarded to the Principal
 */
exports.getPrincipalGrievances = async (req, res) => {
    try {
        // Fetch grievances where current_handler_role = 'principal'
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
                END as student_email
            FROM grievances g
            LEFT JOIN users u ON g.student_id = u.id
            WHERE g.current_handler_role = 'principal' OR g.assigned_domain IS NOT NULL
            ORDER BY 
                CASE UPPER(g.priority)
                    WHEN 'HIGH' THEN 1
                    WHEN 'MEDIUM' THEN 2
                    WHEN 'LOW' THEN 3
                END,
                g.created_at DESC
        `);

        // Get statistics
        // These dashboards use lowercase status names
        grievances.forEach(g => { g.status = g.status.toLowerCase(); });

        const total = grievances.length;
        const awaiting = grievances.filter(g => !g.assigned_domain).length;
        const assigned = grievances.filter(g => g.assigned_domain !== null).length;
        const resolved = grievances.filter(g => g.status === 'resolved').length;

        res.json({
            grievances,
            stats: {
                total,
                awaiting,
                assigned,
                resolved
            }
        });

    } catch (error) {
        console.error('Get principal grievances error:', error);
        res.status(500).json({ error: 'Failed to fetch principal grievances' });
    }
};

/**
 * GET DOMAIN ADMIN GRIEVANCES
 * GET /api/grievances/domain-admin
 * Returns all grievances assigned to the logged-in Domain Admin
 */
exports.getDomainAdminGrievances = async (req, res) => {
    try {
        const userEmail = req.user.email;

        // Fetch grievances where current_handler_email matches the logged-in domain admin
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
                END as student_email
            FROM grievances g
            LEFT JOIN users u ON g.student_id = u.id
            WHERE g.current_handler_email = ?
            ORDER BY 
                CASE UPPER(g.priority)
                    WHEN 'HIGH' THEN 1
                    WHEN 'MEDIUM' THEN 2
                    WHEN 'LOW' THEN 3
                END,
                g.created_at DESC
        `, [userEmail]);

        // Get statistics
        // These dashboards use lowercase status names
        grievances.forEach(g => { g.status = g.status.toLowerCase(); });

        const total = grievances.length;
        const pending = grievances.filter(g => g.status === 'pending').length;
        const inProgress = grievances.filter(g => g.status === 'in_progress').length;
        const resolved = grievances.filter(g => g.status === 'resolved').length;

        res.json({
            grievances,
            stats: {
                total,
                pending,
                inProgress,
                resolved
            }
        });

    } catch (error) {
        console.error('Get domain admin grievances error:', error);
        res.status(500).json({ error: 'Failed to fetch domain admin grievances' });
    }
};

/**
 * GET GRIEVANCE HISTORY/TRACKING
 * GET /api/grievances/:id/history
 * Returns the complete forwarding history for a grievance
 */
exports.getGrievanceHistory = async (req, res) => {
    try {
        const { id } = req.params;

        // Get grievance details first
        const [grievance] = await db.query(
            'SELECT * FROM grievances WHERE id = ?',
            [id]
        );

        if (!grievance || grievance.length === 0) {
            return res.status(404).json({ error: 'Grievance not found' });
        }

        // Check authorization - student can only view their own grievances
        if (req.user.role === 'student' && grievance[0].student_id !== req.user.id) {
            return res.status(403).json({ error: 'Unauthorized to view this grievance history' });
        }

        if (req.user.role !== 'student' && !await findForStaff(req, res)) return;

        // Get complete history from grievance_history table
        const [history] = await db.query(`
            SELECT 
                id,
                action,
                performed_by,
                performed_by_role,
                remarks,
                created_at
            FROM grievance_history
            WHERE grievance_id = ?
            ORDER BY id ASC
        `, [id]);

        // Older anonymous grievances still have the student's email in this entry
        if (grievance[0].is_anonymous) {
            history.forEach(h => { if (h.performed_by_role === 'student') h.performed_by = 'Anonymous'; });
        }

        // Get current handler information
        const currentHandler = {
            role: grievance[0].current_handler_role,
            email: grievance[0].current_handler_email,
            status: grievance[0].status
        };

        res.json({
            grievance: {
                id: grievance[0].id,
                category: grievance[0].category,
                priority: grievance[0].priority,
                status: grievance[0].status,
                created_at: grievance[0].created_at,
                deadline: grievance[0].deadline
            },
            currentHandler,
            history
        });

    } catch (error) {
        console.error('Get grievance history error:', error);
        res.status(500).json({ error: 'Failed to fetch grievance history' });
    }
};


