/** Limits how many failed attempts one address can make. Successful ones do not count. */
module.exports = ({ max, minutes, message }) => {
    const attempts = new Map();
    const windowMs = minutes * 60 * 1000;

    setInterval(() => {
        const now = Date.now();
        for (const [ip, entry] of attempts) if (entry.until < now) attempts.delete(ip);
    }, windowMs).unref();

    return (req, res, next) => {
        const now = Date.now();
        let entry = attempts.get(req.ip);
        if (!entry || entry.until < now) entry = { count: 0, until: now + windowMs };

        if (entry.count >= max) {
            res.set('Retry-After', String(Math.ceil((entry.until - now) / 1000)));
            return res.status(429).json({ success: false, error: message, message });
        }

        res.on('finish', () => {
            if (res.statusCode < 400) return;
            entry.count += 1;
            attempts.set(req.ip, entry);
        });
        next();
    };
};
