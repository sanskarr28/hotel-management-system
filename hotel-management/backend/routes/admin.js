// routes/admin.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { run, get, all } = require('../db');
const { authAdmin, SECRET } = require('../middleware/auth');

// POST /api/admin/login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const admin = await get('SELECT * FROM ADMIN WHERE username = ?', [username]);
        if (!admin) return res.status(401).json({ error: 'Invalid credentials' });

        const match = await bcrypt.compare(password, admin.password);
        if (!match) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ admin_id: admin.admin_id, username: admin.username, role: 'admin' }, SECRET, { expiresIn: '24h' });
        res.json({ token, admin: { admin_id: admin.admin_id, username: admin.username } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/dashboard - Stats
router.get('/dashboard', authAdmin, async (req, res) => {
    try {
        const totalUsers = await get('SELECT COUNT(*) as count FROM USER');
        const totalRooms = await get('SELECT COUNT(*) as count FROM ROOM');
        const availableRooms = await get("SELECT COUNT(*) as count FROM ROOM WHERE status = 'available'");
        const totalBookings = await get('SELECT COUNT(*) as count FROM BOOKING');
        const pendingBookings = await get("SELECT COUNT(*) as count FROM BOOKING WHERE status = 'pending'");
        const approvedBookings = await get("SELECT COUNT(*) as count FROM BOOKING WHERE status = 'approved'");
        const totalRevenue = await get("SELECT SUM(amount) as total FROM PAYMENT WHERE payment_status = 'completed'");

        // Booking status breakdown
        const bookingStats = await all(`
            SELECT status, COUNT(*) as count 
            FROM BOOKING 
            GROUP BY status
        `);

        // Recent bookings
        const recentBookings = await all(`
            SELECT b.booking_id, b.check_in, b.check_out, b.status,
                   u.name AS user_name, r.room, rt.type_name, p.amount
            FROM BOOKING b
            JOIN USER u ON b.user_id = u.user_id
            JOIN ROOM r ON b.room_id = r.room_id
            JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
            LEFT JOIN PAYMENT p ON p.booking_id = b.booking_id
            ORDER BY b.booking_id DESC
            LIMIT 5
        `);

        res.json({
            stats: {
                totalUsers: totalUsers.count,
                totalRooms: totalRooms.count,
                availableRooms: availableRooms.count,
                totalBookings: totalBookings.count,
                pendingBookings: pendingBookings.count,
                approvedBookings: approvedBookings.count,
                totalRevenue: totalRevenue.total || 0
            },
            bookingStats,
            recentBookings
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
