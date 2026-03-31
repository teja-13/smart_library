# LibraryOS — Backend API

Complete Node.js + Express + MongoDB backend for the Smart Library Management System.

---

## 🚀 Setup in 3 Steps

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` — at minimum set `MONGODB_URI` and `JWT_SECRET`.

### 3. Seed the database (creates default accounts + 20 sample books)
```bash
npm run seed
```

### 4. Start the server
```bash
npm run dev      # development (auto-restart)
npm start        # production
```
Server runs at: **http://localhost:5000**

---

## 🔑 Default Login Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| 👑 Admin | admin@libraryos.com | Admin@123 |
| 📋 Librarian | librarian@libraryos.com | Librarian@123 |
| 🎓 Student | student@libraryos.com | Student@123 |

> **Librarians and Admins cannot self-register.** They must be created:
> - Via `npm run seed` (for initial setup)
> - Via the Admin Dashboard → Librarian Management → Add Librarian
> - Via the Admin Dashboard → Admin Management → Add Admin

---

## 📡 API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Student self-registration (requires approval) |
| POST | `/api/auth/login` | Public | Login, returns JWT token |
| GET | `/api/auth/me` | Auth | Get current user profile |

### Books
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/books` | Auth | List books (`?search=&page=&limit=&category=`) |
| POST | `/api/books` | Librarian/Admin | Add a book |
| PUT | `/api/books/:id` | Librarian/Admin | Update a book |
| DELETE | `/api/books/:id` | Librarian/Admin | Delete a book |
| GET | `/api/books/isbn/:isbn` | Auth | Fetch metadata from Google Books |
| GET | `/api/books/issued/:studentId` | Auth | Get issued books for a student |
| GET | `/api/books/all-issued` | Librarian/Admin | All issued books (`?status=issued|overdue`) |
| POST | `/api/books/issue` | Librarian/Admin | Issue book `{ bookId, studentId }` |
| POST | `/api/books/return` | Librarian/Admin | Return book `{ bookId, studentId }` |
| POST | `/api/books/issue/barcode` | Librarian/Admin | Issue via `{ isbn, rollNumber }` |
| POST | `/api/books/return/barcode` | Librarian/Admin | Return via `{ isbn, rollNumber }` |

### Students
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/students` | Librarian/Admin | List students (`?search=&approved=true/false`) |
| GET | `/api/students/:id` | Librarian/Admin | Get student with issued books & fines |
| PUT | `/api/students/approve/:id` | Librarian/Admin | Approve student signup |
| DELETE | `/api/students/:id` | Librarian/Admin | Remove student |

### Librarians
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/librarians` | Admin/Librarian | List all librarians |
| POST | `/api/librarians` | Admin only | Add a librarian |
| DELETE | `/api/librarians/:id` | Admin only | Remove a librarian |

### Admins
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admins` | Admin only | List all admins |
| POST | `/api/admins` | Admin only | Add an admin |
| GET | `/api/admins/stats` | Admin/Librarian | Dashboard statistics |

### Fines
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/fines` | Admin/Librarian | All fines (`?paid=true/false`) |
| GET | `/api/fines/:studentId` | Auth | Fines for a student |
| PUT | `/api/fines/pay/:id` | Admin/Librarian | Mark fine as paid |

### Reservations
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/reservations` | Auth | Reserve a book `{ bookId, studentId }` |
| GET | `/api/reservations/:bookId` | Auth | Get reservation queue for a book |
| GET | `/api/reservations/student/:studentId` | Auth | Student's reservations |
| DELETE | `/api/reservations/:id` | Auth | Cancel a reservation |

---

## ⚙️ Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/libraryos
JWT_SECRET=your_strong_secret_here
JWT_EXPIRES_IN=7d
FINE_PER_DAY=5          # ₹5 per overdue day
GOOGLE_BOOKS_API_KEY=   # optional — works without it
NODE_ENV=development
```

---

## 🗂 Project Structure

```
src/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js
│   ├── bookController.js
│   ├── studentController.js
│   ├── librarianController.js
│   ├── adminController.js
│   ├── fineController.js
│   └── reservationController.js
├── middleware/
│   └── auth.js                # JWT verify + role guards
├── models/
│   ├── User.js                # Student / Librarian / Admin
│   ├── Book.js
│   ├── IssuedBook.js
│   ├── Fine.js
│   └── Reservation.js
├── routes/
│   ├── auth.js
│   ├── books.js
│   ├── students.js
│   ├── librarians.js
│   ├── admins.js
│   ├── fines.js
│   └── reservations.js
├── utils/
│   ├── seed.js                # Database seeder
│   └── fineCalculator.js      # Daily cron job logic
└── server.js
```

---

## 🔒 Security Features
- Passwords hashed with **bcryptjs** (12 rounds)
- JWT authentication on all protected routes
- Role-based access control (student / librarian / admin)
- Student approval gate — unapproved students cannot log in
- Password never returned in any API response
- Fine block — students with unpaid fines cannot issue new books

## 📅 Automatic Fine Calculation
A cron job runs **every day at midnight** and:
1. Marks all overdue issued books with `status: 'overdue'`
2. Creates or updates fine records at `FINE_PER_DAY` (₹5/day default)
3. Paid fines are never recalculated

