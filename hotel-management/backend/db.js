// db.js - Database connection using sqlite3 (raw SQL queries)
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'hotel.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let db;

function getDB() {
    if (!db) {
        db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) {
                console.error('Error connecting to database:', err.message);
            } else {
                console.log('Connected to SQLite database.');
                db.run('PRAGMA foreign_keys = ON');
            }
        });
    }
    return db;
}

function initDB() {
    const db = getDB();
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
    
    // Split by semicolons and run each statement
    const statements = schema.split(';').filter(s => s.trim().length > 0);
    
    db.serialize(() => {
        statements.forEach(stmt => {
            db.run(stmt + ';', (err) => {
                if (err && !err.message.includes('already exists')) {
                    console.error('Schema error:', err.message);
                }
            });
        });
        console.log('Database initialized successfully.');
    });
}

// Helper: run a query (INSERT, UPDATE, DELETE)
function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDB().run(sql, params, function(err) {
            if (err) reject(err);
            else resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
}

// Helper: get single row
function get(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDB().get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

// Helper: get all rows
function all(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDB().all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

module.exports = { initDB, run, get, all };
