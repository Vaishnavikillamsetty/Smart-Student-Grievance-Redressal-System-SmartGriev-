// Test server startup
try {
    console.log('Testing imports...');

    const express = require('express');
    console.log('✅ express loaded');

    const cors = require('cors');
    console.log('✅ cors loaded');

    const path = require('path');
    console.log('✅ path loaded');

    require('dotenv').config();
    console.log('✅ dotenv loaded');

    const authRoutes = require('./routes/authRoutes');
    console.log('✅ authRoutes loaded');

    const grievanceRoutes = require('./routes/grievanceRoutes');
    console.log('✅ grievanceRoutes loaded');

    const feedbackRoutes = require('./routes/feedbackRoutes');
    console.log('✅ feedbackRoutes loaded');

    const aiRoutes = require('./routes/aiRoutes');
    console.log('✅ aiRoutes loaded');

    console.log('\n✅ All modules loaded successfully!');

} catch (error) {
    console.error('\n❌ Error loading modules:');
    console.error(error);
    process.exit(1);
}
