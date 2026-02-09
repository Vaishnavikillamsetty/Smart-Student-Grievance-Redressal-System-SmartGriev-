const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const grievanceController = require('../controllers/grievanceController');
const { authenticateToken, isAdmin, isStudent } = require('../middleware/auth');

// Configure multer for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'grievance-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// Student routes
router.post('/', authenticateToken, upload.single('image'), grievanceController.createGrievance);
router.get('/my', authenticateToken, grievanceController.getMyGrievances);
router.get('/:id/history', authenticateToken, grievanceController.getGrievanceHistory);


// Department Admin (HOD) routes
router.get('/department', authenticateToken, grievanceController.getDepartmentGrievances);
router.post('/:id/forward', authenticateToken, grievanceController.forwardGrievance);

// Principal routes
router.get('/principal', authenticateToken, grievanceController.getPrincipalGrievances);

// Domain Admin routes
router.get('/domain-admin', authenticateToken, grievanceController.getDomainAdminGrievances);

// Admin routes
router.get('/all', authenticateToken, isAdmin, grievanceController.getAllGrievances);
router.get('/stats', authenticateToken, isAdmin, grievanceController.getStatistics);
router.put('/:id/status', authenticateToken, grievanceController.updateStatus);
router.put('/:id/resolve', authenticateToken, isAdmin, grievanceController.resolveGrievance);

module.exports = router;
