// routes/users.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { run, get, all } = require('../db');
const { authUser, authAdmin, SECRET } = require('../middleware/auth');

// POST /api/users/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        if (!name || !email || !phone || !password)
            return res.status(400).json({ error: 'All fields required' });

        const existing = await get('SELECT user_id FROM USER WHERE email = ?', [email]);
        if (existing) return res.status(409).json({ error: 'Email already registered' });

        const hashed = await bcrypt.hash(password, 10);
        const result = await run(
            'INSERT INTO USER (name, email, phone, password) VALUES (?, ?, ?, ?)',
            [name, email, phone, hashed]
        );
        res.status(201).json({ message: 'User registered successfully', user_id: result.lastID });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/users/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await get('SELECT * FROM USER WHERE email = ?', [email]);
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ user_id: user.user_id, name: user.name, role: 'user' }, SECRET, { expiresIn: '24h' });
        res.json({ token, user: { user_id: user.user_id, name: user.name, email: user.email } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/users/profile
router.get('/profile', authUser, async (req, res) => {
    try {
        const user = await get(
            'SELECT user_id, name, email, phone FROM USER WHERE user_id = ?',
            [req.user.user_id]
        );
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/users/all (admin only)
router.get('/all', authAdmin, async (req, res) => {
    try {
        const users = await all('SELECT user_id, name, email, phone FROM USER ORDER BY user_id DESC');
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/users/:id (admin only)
router.delete('/:id', authAdmin, async (req, res) => {
    try {
        await run('DELETE FROM USER WHERE user_id = ?', [req.params.id]);
        res.json({ message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
