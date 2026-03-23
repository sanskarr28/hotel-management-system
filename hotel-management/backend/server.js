// server.js - Main Express Server
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./db');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Hotel Management System API Running' });
});

// Catch-all: serve frontend
app.get('*splat', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Initialize DB then start server
initDB();
app.listen(PORT, () => {
    console.log(`\n🏨 Hotel Management System running at http://localhost:${PORT}`);
    console.log(`📊 Admin Login: username=admin, password=admin123`);
    console.log(`🔑 API docs available at http://localhost:${PORT}/api/health\n`);
});
