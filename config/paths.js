const os = require('os');
const path = require('path');

// Vercel only allows writing to the temporary folder. Data there is lost when the server restarts,
// so use a host with a disk (or set DB_PATH and UPLOAD_DIR) for anything that must be kept.
const root = process.env.VERCEL ? os.tmpdir() : path.join(__dirname, '..');

module.exports = {
    DB_PATH: process.env.DB_PATH || path.join(root, 'smartgriev_new.db'),
    UPLOAD_DIR: process.env.UPLOAD_DIR || path.join(root, 'uploads')
};
