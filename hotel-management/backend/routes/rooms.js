// routes/rooms.js
const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db');
const { authAdmin } = require('../middleware/auth');

// GET /api/rooms - Get all rooms with type info
router.get('/', async (req, res) => {
    try {
        const rooms = await all(`
            SELECT r.room_id, r.room, r.status,
                   rt.type_id, rt.type_name, rt.price, rt.capacity
            FROM ROOM r
            JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
            ORDER BY r.room_id
        `);
        res.json(rooms);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/rooms/available?check_in=&check_out=
router.get('/available', async (req, res) => {
    try {
        const { check_in, check_out } = req.query;
        let sql;
        let params;

        if (check_in && check_out) {
            // Rooms not booked in the given date range
            sql = `
                SELECT r.room_id, r.room, r.status,
                       rt.type_id, rt.type_name, rt.price, rt.capacity
                FROM ROOM r
                JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
                WHERE r.status = 'available'
                AND r.room_id NOT IN (
                    SELECT room_id FROM BOOKING
                    WHERE status IN ('pending', 'approved')
                    AND NOT (check_out <= ? OR check_in >= ?)
                )
                ORDER BY rt.price
            `;
            params = [check_in, check_out];
        } else {
            sql = `
                SELECT r.room_id, r.room, r.status,
                       rt.type_id, rt.type_name, rt.price, rt.capacity
                FROM ROOM r
                JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
                WHERE r.status = 'available'
                ORDER BY rt.price
            `;
            params = [];
        }
        const rooms = await all(sql, params);
        res.json(rooms);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/rooms/types - Get all room types
router.get('/types', async (req, res) => {
    try {
        const types = await all('SELECT * FROM ROOM_TYPE ORDER BY price');
        res.json(types);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/rooms/:id
router.get('/:id', async (req, res) => {
    try {
        const room = await get(`
            SELECT r.room_id, r.room, r.status,
                   rt.type_id, rt.type_name, rt.price, rt.capacity
            FROM ROOM r
            JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
            WHERE r.room_id = ?
        `, [req.params.id]);
        if (!room) return res.status(404).json({ error: 'Room not found' });
        res.json(room);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/rooms (admin only)
router.post('/', authAdmin, async (req, res) => {
    try {
        const { room, status, type_id } = req.body;
        if (!room || !type_id) return res.status(400).json({ error: 'Room number and type required' });
        const result = await run(
            'INSERT INTO ROOM (room, status, type_id) VALUES (?, ?, ?)',
            [room, status || 'available', type_id]
        );
        res.status(201).json({ message: 'Room added', room_id: result.lastID });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/rooms/:id (admin only)
router.put('/:id', authAdmin, async (req, res) => {
    try {
        const { room, status, type_id } = req.body;
        await run(
            'UPDATE ROOM SET room = ?, status = ?, type_id = ? WHERE room_id = ?',
            [room, status, type_id, req.params.id]
        );
        res.json({ message: 'Room updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/rooms/:id (admin only)
router.delete('/:id', authAdmin, async (req, res) => {
    try {
        await run('DELETE FROM ROOM WHERE room_id = ?', [req.params.id]);
        res.json({ message: 'Room deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/rooms/types (admin only) 
router.post('/types/add', authAdmin, async (req, res) => {
    try {
        const { type_name, price, capacity } = req.body;
        const result = await run(
            'INSERT INTO ROOM_TYPE (type_name, price, capacity) VALUES (?, ?, ?)',
            [type_name, price, capacity]
        );
        res.status(201).json({ message: 'Room type added', type_id: result.lastID });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
