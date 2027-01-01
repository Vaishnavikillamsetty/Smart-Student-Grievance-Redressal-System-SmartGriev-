// Password for accounts created by the setup scripts. It is never stored in the code.
require('dotenv').config();

if (!process.env.SEED_PASSWORD) {
    console.error('❌ Set SEED_PASSWORD in .env first (see .env.example).');
    process.exit(1);
}

module.exports = process.env.SEED_PASSWORD;
