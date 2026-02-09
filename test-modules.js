// Test loading modules one by one
console.log('Testing module loading...\n');

try {
    console.log('1. Loading express...');
    const express = require('express');
    console.log('   ✅ express loaded\n');

    console.log('2. Loading database config...');
    const db = require('./config/database');
    console.log('   ✅ database config loaded\n');

    console.log('3. Loading auth controller...');
    const authController = require('./controllers/authController');
    console.log('   ✅ auth controller loaded\n');

    console.log('4. Loading grievance controller...');
    const grievanceController = require('./controllers/grievanceController');
    console.log('   ✅ grievance controller loaded\n');

    console.log('5. Loading feedback controller...');
    const feedbackController = require('./controllers/feedbackController');
    console.log('   ✅ feedback controller loaded\n');

    console.log('6. Loading auth routes...');
    const authRoutes = require('./routes/authRoutes');
    console.log('   ✅ auth routes loaded\n');

    console.log('7. Loading grievance routes...');
    const grievanceRoutes = require('./routes/grievanceRoutes');
    console.log('   ✅ grievance routes loaded\n');

    console.log('8. Loading feedback routes...');
    const feedbackRoutes = require('./routes/feedbackRoutes');
    console.log('   ✅ feedback routes loaded\n');

    console.log('✅ ALL MODULES LOADED SUCCESSFULLY!\n');

} catch (error) {
    console.error('\n❌ ERROR:');
    console.error(error.message);
    console.error('\nFull error:');
    console.error(error);
    process.exit(1);
}
