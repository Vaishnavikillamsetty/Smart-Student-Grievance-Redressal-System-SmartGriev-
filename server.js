const express = require('express');
const path = require('path');
require('dotenv').config();
const { UPLOAD_DIR } = require('./config/paths');
const { ready } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.disable('x-powered-by');
app.set('trust proxy', 1); // the host's proxy passes on the visitor's address
app.use((req, res, next) => {
    res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'same-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    });
    next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static('public'));
app.use('/uploads', express.static(UPLOAD_DIR));

// Load routes
const authRoutes = require('./routes/authRoutes');
const grievanceRoutes = require('./routes/grievanceRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

// The host checks this before sending visitors to a new version.
app.get('/api/health', async (req, res) => {
    try {
        await ready;
        res.json({ status: 'ok' });
    } catch {
        res.status(503).json({ status: 'database unavailable' });
    }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/grievances', grievanceRoutes);
app.use('/api/feedback', feedbackRoutes);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Upload problems and bad requests come back as messages the pages can show
app.use('/api', (error, req, res, next) => {
    const tooBig = error.code === 'LIMIT_FILE_SIZE';
    const known = tooBig || error.message === 'Only image files are allowed' || error.status === 400;
    if (!known) console.error('Request failed:', error);
    res.status(known ? 400 : 500).json({
        error: tooBig ? 'The image must be smaller than 5 MB' : error.message === 'Only image files are allowed' ? 'Only JPG, PNG and GIF images are allowed' : known ? 'The request could not be read' : 'Something went wrong. Please try again.'
    });
});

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

app.get('/hod-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'hod-dashboard.html'));
});

app.get('/principal-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'principal-dashboard.html'));
});

app.get('/domain-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'domain-dashboard.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`SmartGriev Server Running`);
    console.log(`${'='.repeat(60)}`);
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Admin Dashboard: http://localhost:${PORT}/admin-dashboard`);
    console.log(`Student Dashboard: http://localhost:${PORT}/student-dashboard`);
    console.log(`HOD Dashboard: http://localhost:${PORT}/hod-dashboard`);
    console.log(`Principal Dashboard: http://localhost:${PORT}/principal-dashboard`);
    console.log(`Domain Dashboard: http://localhost:${PORT}/domain-dashboard`);
    console.log(`${'='.repeat(60)}\n`);
});
