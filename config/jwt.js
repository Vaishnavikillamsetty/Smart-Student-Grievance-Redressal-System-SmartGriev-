const crypto = require('crypto');

if (!process.env.JWT_SECRET) {
    console.warn('⚠️  JWT_SECRET is not set. Using a random one, so logins end when the server restarts.');
}

module.exports = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
