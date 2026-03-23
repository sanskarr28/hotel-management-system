// middleware/auth.js
const jwt = require('jsonwebtoken');
const SECRET = 'hotel_secret_2024';

function authUser(req, res, next) {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    try {
        req.user = jwt.verify(token, SECRET);
        next();
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
}

function authAdmin(req, res, next) {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    try {
        const decoded = jwt.verify(token, SECRET);
        if (decoded.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
        req.admin = decoded;
        next();
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
}

module.exports = { authUser, authAdmin, SECRET };
