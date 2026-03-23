// routes/bookings.js
const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db');
const { authUser, authAdmin } = require('../middleware/auth');

// POST /api/bookings - Create booking (user)
router.post('/', authUser, async (req, res) => {
    try {
        const { room_id, check_in, check_out } = req.body;
        const user_id = req.user.user_id;

        if (!room_id || !check_in || !check_out)
            return res.status(400).json({ error: 'All fields required' });

        // Check room exists and is available
        const room = await get('SELECT * FROM ROOM WHERE room_id = ? AND status = ?', [room_id, 'available']);
        if (!room) return res.status(400).json({ error: 'Room not available' });

        // Check for date conflict
        const conflict = await get(`
            SELECT booking_id FROM BOOKING
            WHERE room_id = ?
              AND status IN ('pending', 'approved')
              AND NOT (check_out <= ? OR check_in >= ?)
        `, [room_id, check_in, check_out]);
        if (conflict) return res.status(409).json({ error: 'Room already booked for these dates' });

        // Get price and calculate amount
        const roomInfo = await get(`
            SELECT rt.price FROM ROOM r
            JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
            WHERE r.room_id = ?
        `, [room_id]);

        const days = Math.ceil((new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24));
        if (days <= 0) return res.status(400).json({ error: 'Invalid dates' });
        const amount = roomInfo.price * days;

        // Insert booking
        const bookingResult = await run(
            'INSERT INTO BOOKING (check_in, check_out, status, user_id, room_id) VALUES (?, ?, ?, ?, ?)',
            [check_in, check_out, 'pending', user_id, room_id]
        );

        // Insert payment record
        await run(
            'INSERT INTO PAYMENT (amount, payment_date, payment_status, booking_id) VALUES (?, ?, ?, ?)',
            [amount, new Date().toISOString().split('T')[0], 'pending', bookingResult.lastID]
        );

        res.status(201).json({
            message: 'Booking created successfully',
            booking_id: bookingResult.lastID,
            amount
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/bookings/my - User's own bookings
router.get('/my', authUser, async (req, res) => {
    try {
        const bookings = await all(`
            SELECT b.booking_id, b.check_in, b.check_out, b.status,
                   r.room, rt.type_name, rt.price,
                   p.amount, p.payment_status, p.payment_date
            FROM BOOKING b
            JOIN ROOM r ON b.room_id = r.room_id
            JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
            LEFT JOIN PAYMENT p ON p.booking_id = b.booking_id
            WHERE b.user_id = ?
            ORDER BY b.booking_id DESC
        `, [req.user.user_id]);
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/bookings/all - All bookings (admin)
router.get('/all', authAdmin, async (req, res) => {
    try {
        const bookings = await all(`
            SELECT b.booking_id, b.check_in, b.check_out, b.status,
                   u.name AS user_name, u.email, u.phone,
                   r.room, rt.type_name, rt.price,
                   p.amount, p.payment_status, p.payment_id
            FROM BOOKING b
            JOIN USER u ON b.user_id = u.user_id
            JOIN ROOM r ON b.room_id = r.room_id
            JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
            LEFT JOIN PAYMENT p ON p.booking_id = b.booking_id
            ORDER BY b.booking_id DESC
        `);
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/bookings/:id/status - Approve/Reject (admin)
router.put('/:id/status', authAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        if (!['approved', 'rejected', 'pending'].includes(status))
            return res.status(400).json({ error: 'Invalid status' });

        await run('UPDATE BOOKING SET status = ? WHERE booking_id = ?', [status, req.params.id]);

        // Update payment status accordingly
        if (status === 'approved') {
            await run('UPDATE PAYMENT SET payment_status = ? WHERE booking_id = ?', ['completed', req.params.id]);
            // Update room status
            const booking = await get('SELECT room_id FROM BOOKING WHERE booking_id = ?', [req.params.id]);
            if (booking) await run('UPDATE ROOM SET status = ? WHERE room_id = ?', ['booked', booking.room_id]);
        } else if (status === 'rejected') {
            await run('UPDATE PAYMENT SET payment_status = ? WHERE booking_id = ?', ['refunded', req.params.id]);
            const booking = await get('SELECT room_id FROM BOOKING WHERE booking_id = ?', [req.params.id]);
            if (booking) await run('UPDATE ROOM SET status = ? WHERE room_id = ?', ['available', booking.room_id]);
        }

        res.json({ message: `Booking ${status} successfully` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/bookings/:id - Cancel booking (user)
router.delete('/:id', authUser, async (req, res) => {
    try {
        const booking = await get(
            'SELECT * FROM BOOKING WHERE booking_id = ? AND user_id = ?',
            [req.params.id, req.user.user_id]
        );
        if (!booking) return res.status(404).json({ error: 'Booking not found' });
        if (booking.status === 'approved') return res.status(400).json({ error: 'Cannot cancel approved booking' });

        await run('UPDATE BOOKING SET status = ? WHERE booking_id = ?', ['cancelled', req.params.id]);
        await run('UPDATE PAYMENT SET payment_status = ? WHERE booking_id = ?', ['refunded', req.params.id]);
        res.json({ message: 'Booking cancelled' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
