// Creates the database with all tables, the departments and the staff accounts.
// Needs SEED_PASSWORD in .env. Existing data is kept.
require('./config/seedPassword');
const db = require('./config/database');

db.ready
    .then(() => console.log('🎉 Database is ready. Start the server with: npm start'))
    .catch((error) => {
        console.error('❌ Database setup failed:', error.message);
        process.exitCode = 1;
    })
    .finally(() => db.db.close());
