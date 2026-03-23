
-- USER Table
CREATE TABLE IF NOT EXISTS USER (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    password TEXT NOT NULL
);

-- ADMIN Table
CREATE TABLE IF NOT EXISTS ADMIN (
    admin_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
);

-- ROOM_TYPE Table
CREATE TABLE IF NOT EXISTS ROOM_TYPE (
    type_id INTEGER PRIMARY KEY AUTOINCREMENT,
    type_name TEXT NOT NULL,
    price REAL NOT NULL,
    capacity INTEGER NOT NULL
);

-- ROOM Table
CREATE TABLE IF NOT EXISTS ROOM (
    room_id INTEGER PRIMARY KEY AUTOINCREMENT,
    room TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available', 'booked', 'maintenance')),
    type_id INTEGER NOT NULL,
    FOREIGN KEY (type_id) REFERENCES ROOM_TYPE(type_id)
);

-- BOOKING Table
CREATE TABLE IF NOT EXISTS BOOKING (
    booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
    check_in TEXT NOT NULL,
    check_out TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'cancelled')),
    user_id INTEGER NOT NULL,
    room_id INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES USER(user_id),
    FOREIGN KEY (room_id) REFERENCES ROOM(room_id)
);

-- PAYMENT Table
CREATE TABLE IF NOT EXISTS PAYMENT (
    payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    payment_date TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK(payment_status IN ('pending', 'completed', 'failed', 'refunded')),
    booking_id INTEGER NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES BOOKING(booking_id)
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Default Admin
INSERT OR IGNORE INTO ADMIN (username, password) VALUES ('admin', '$2b$10$DOa6wfmzslsMqG6enT/jxuBsbR2DlYk5ZMSYDxQqRjvDhGlSSMfOq');
-- password: admin123

-- Room Types
INSERT OR IGNORE INTO ROOM_TYPE (type_name, price, capacity) VALUES ('Standard', 2500.00, 2);
INSERT OR IGNORE INTO ROOM_TYPE (type_name, price, capacity) VALUES ('Deluxe', 4500.00, 2);
INSERT OR IGNORE INTO ROOM_TYPE (type_name, price, capacity) VALUES ('Suite', 8000.00, 4);
INSERT OR IGNORE INTO ROOM_TYPE (type_name, price, capacity) VALUES ('Presidential Suite', 15000.00, 6);

-- Rooms
INSERT OR IGNORE INTO ROOM (room, status, type_id) VALUES ('101', 'available', 1);
INSERT OR IGNORE INTO ROOM (room, status, type_id) VALUES ('102', 'available', 1);
INSERT OR IGNORE INTO ROOM (room, status, type_id) VALUES ('103', 'maintenance', 1);
INSERT OR IGNORE INTO ROOM (room, status, type_id) VALUES ('201', 'available', 2);
INSERT OR IGNORE INTO ROOM (room, status, type_id) VALUES ('202', 'available', 2);
INSERT OR IGNORE INTO ROOM (room, status, type_id) VALUES ('203', 'available', 2);
INSERT OR IGNORE INTO ROOM (room, status, type_id) VALUES ('301', 'available', 3);
INSERT OR IGNORE INTO ROOM (room, status, type_id) VALUES ('302', 'available', 3);
INSERT OR IGNORE INTO ROOM (room, status, type_id) VALUES ('401', 'available', 4);
