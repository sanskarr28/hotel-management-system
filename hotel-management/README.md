# 🏨 Hotel Management System
### By Sanskar Dharmadhikari · 24BCE1443
**Database Assignment - DA-1**

---

## 📁 Project Structure

```
hotel-management/
├── backend/
│   ├── server.js           ← Main Express server (entry point)
│   ├── db.js               ← SQLite connection + raw SQL helpers
│   ├── schema.sql          ← Full database schema (CREATE TABLE + seed data)
│   ├── middleware/
│   │   └── auth.js         ← JWT authentication middleware
│   └── routes/
│       ├── users.js        ← User register/login/profile/delete
│       ├── rooms.js        ← Room CRUD + availability search
│       ├── bookings.js     ← Create/view/approve/cancel bookings
│       └── admin.js        ← Admin login + dashboard stats
│
└── frontend/
    ├── index.html          ← Home page
    ├── css/style.css       ← Full stylesheet (Art Deco luxury theme)
    ├── js/main.js          ← Shared JS utilities
    └── pages/
        ├── rooms.html          ← Browse & book rooms
        ├── login.html          ← User login
        ├── register.html       ← User registration
        ├── my-bookings.html    ← User booking history
        ├── services.html       ← Hotel services
        ├── about.html          ← About page
        ├── contact.html        ← Contact form
        ├── admin-login.html    ← Admin login
        ├── admin-dashboard.html← Admin stats dashboard
        ├── admin-bookings.html ← Approve/reject bookings
        ├── admin-rooms.html    ← Add/edit/delete rooms
        └── admin-users.html    ← View/delete users
```

---

## 🗄️ Database Schema (ER → Relational)

Based exactly on your DA-1 ER diagram:

### Tables

```sql
-- 1. USER
user_id (PK), name, email, phone, password

-- 2. ADMIN
admin_id (PK), username, password

-- 3. ROOM_TYPE
type_id (PK), type_name, price, capacity

-- 4. ROOM
room_id (PK), room, status, type_id (FK → ROOM_TYPE)

-- 5. BOOKING
booking_id (PK), check_in, check_out, status, user_id (FK → USER), room_id (FK → ROOM)

-- 6. PAYMENT
payment_id (PK), amount, payment_date, payment_status, booking_id (FK → BOOKING)
```

### Key SQL Queries Used in Project

**Availability Search (JOIN + subquery):**
```sql
SELECT r.room_id, r.room, r.status, rt.type_id, rt.type_name, rt.price, rt.capacity
FROM ROOM r
JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
WHERE r.status = 'available'
AND r.room_id NOT IN (
    SELECT room_id FROM BOOKING
    WHERE status IN ('pending', 'approved')
    AND NOT (check_out <= ? OR check_in >= ?)
)
ORDER BY rt.price
```

**Booking History (multi-table JOIN):**
```sql
SELECT b.booking_id, b.check_in, b.check_out, b.status,
       r.room, rt.type_name, rt.price,
       p.amount, p.payment_status, p.payment_date
FROM BOOKING b
JOIN ROOM r ON b.room_id = r.room_id
JOIN ROOM_TYPE rt ON r.type_id = rt.type_id
LEFT JOIN PAYMENT p ON p.booking_id = b.booking_id
WHERE b.user_id = ?
ORDER BY b.booking_id DESC
```

**Admin All Bookings (5-table JOIN):**
```sql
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
```

**Dashboard Stats (aggregate queries):**
```sql
SELECT COUNT(*) as count FROM USER;
SELECT SUM(amount) as total FROM PAYMENT WHERE payment_status = 'completed';
SELECT status, COUNT(*) as count FROM BOOKING GROUP BY status;
```

---

## ⚙️ Setup & Run

### Prerequisites
- Node.js (v16 or higher)
- npm

### Steps

```bash
# 1. Go to backend folder
cd backend

# 2. Install dependencies
npm install

# 3. Start the server
node server.js
```

### Access the App
- **Frontend:** http://localhost:3000
- **Admin Login:** http://localhost:3000/pages/admin-login.html

---

## 🔑 Default Credentials

| Role  | Username | Password |
|-------|----------|----------|
| Admin | `admin`  | `admin123` |

For users: Register a new account on the website.

---

## 📋 Modules Implemented

| # | Module | Status |
|---|--------|--------|
| 1 | Home Module | ✅ |
| 2 | About Module | ✅ |
| 3 | Rooms Module | ✅ |
| 4 | Service Module | ✅ |
| 5 | Registration & Login Module | ✅ |
| 6 | Booking Module | ✅ |
| 7 | Contact Module | ✅ |
| 8 | Admin Login | ✅ |
| 9 | Dashboard | ✅ |
| 10 | User Management | ✅ |
| 11 | Booking Records & Status | ✅ |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js + Express.js |
| Database | SQLite3 (raw SQL queries — NO ORM) |
| Auth | JWT (jsonwebtoken) + bcryptjs |

> **Note:** No MongoDB. All queries are hand-written SQL as required.

---

## 🔗 API Endpoints

### Users
- `POST /api/users/register` — Register new user
- `POST /api/users/login` — User login
- `GET /api/users/profile` — Get profile (auth required)
- `GET /api/users/all` — All users (admin only)
- `DELETE /api/users/:id` — Delete user (admin only)

### Rooms
- `GET /api/rooms` — All rooms
- `GET /api/rooms/available` — Available rooms (optional date filter)
- `GET /api/rooms/types` — Room types
- `POST /api/rooms` — Add room (admin only)
- `PUT /api/rooms/:id` — Edit room (admin only)
- `DELETE /api/rooms/:id` — Delete room (admin only)

### Bookings
- `POST /api/bookings` — Create booking (user)
- `GET /api/bookings/my` — My bookings (user)
- `GET /api/bookings/all` — All bookings (admin)
- `PUT /api/bookings/:id/status` — Approve/reject (admin)
- `DELETE /api/bookings/:id` — Cancel (user)

### Admin
- `POST /api/admin/login` — Admin login
- `GET /api/admin/dashboard` — Dashboard stats

---

*Hotel Management System · Database Subject Project · VIT Chennai · 2024*
