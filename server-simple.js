const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

console.log('✅ Basic modules loaded');

try {
    const authRoutes = require('./routes/authRoutes');
    const grievanceRoutes = require('./routes/grievanceRoutes');
    const feedbackRoutes = require('./routes/feedbackRoutes');

    console.log('✅ All routes loaded');

    const app = express();
    const PORT = process.env.PORT || 3000;

    // Middleware
    app.use(cors());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Serve static files
    app.use(express.static('public'));
    app.use('/uploads', express.static('uploads'));

    // API Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/grievances', grievanceRoutes);
    app.use('/api/feedback', feedbackRoutes);

    // Serve frontend pages
    app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });

    app.get('/student-dashboard', (req, res) => {
        res.sendFile(path.join(__dirname, 'public', 'student-dashboard.html'));
    });

    app.get('/admin-dashboard', (req, res) => {
        res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
    });

    // Start server
    app.listen(PORT, () => {
        console.log(`\n${'='.repeat(60)}`);
        console.log(`🚀 SmartGriev Server Running`);
        console.log(`${'='.repeat(60)}`);
        console.log(`📍 Server: http://localhost:${PORT}`);
        console.log(`📊 Admin Dashboard: http://localhost:${PORT}/admin-dashboard`);
        console.log(`👨‍🎓 Student Dashboard: http://localhost:${PORT}/student-dashboard`);
        console.log(`${'='.repeat(60)}\n`);
    });

} catch (error) {
    console.error('\n❌ ERROR STARTING SERVER:');
    console.error(error);
    console.error('\nStack trace:');
    console.error(error.stack);
    process.exit(1);
}
