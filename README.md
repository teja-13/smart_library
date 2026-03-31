# 📚 Smart Library System

A comprehensive full-stack library management system built with modern web technologies. This system enables students, librarians, and administrators to manage library operations efficiently, including book borrowing, returns, reservations, and fine tracking.

---

## 🎯 Features

### For Students
- 📖 Browse and search library books
- 📋 Borrow and return books with QR code scanning
- ⏰ Track borrowed books and due dates
- 💰 View and manage fines
- 🔖 Reserve books
- 📊 View borrowing history

### For Librarians
- 📁 Manage book inventory (add, edit, delete books)
- ✅ Approve student registrations
- 🔄 Process book issuance and returns
- 💳 Manage student fines
- 📈 View library statistics
- 🔔 Track reservations

### For Administrators
- 👥 Manage users (students, librarians, admins)
- 📚 Oversee book management
- 💰 Monitor fines and penalties
- 🔐 System configuration
- 📊 Generate reports
- 👤 Manage librarian accounts

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Password Encryption**: bcryptjs
- **API Protocol**: REST

### Frontend
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Routing**: React Router v7
- **QR Code**: html5-qrcode

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** (v7 or higher)
- **MongoDB** (v4.4 or higher) - Running locally or via Docker
- **Git**

### MongoDB Setup
If MongoDB is not installed:
- **Local Installation**: Download from [mongodb.com](https://www.mongodb.com/try/download/community)
- **Docker**: `docker run -d -p 27017:27017 --name mongodb mongo`

---

## 🚀 Quick Start Guide

### 1. Clone and Navigate to Project

```bash
cd Smart-Library-System
```

### 2. Backend Setup

#### Step 1: Navigate to Backend Directory
```bash
cd backend
```

#### Step 2: Install Dependencies
```bash
npm install
```

#### Step 3: Configure Environment Variables

Make sure `.env` file exists with the following configuration:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart_library
JWT_SECRET=supersecretkey
BORROW_DAYS=14
FINE_PER_DAY=5
```

**Environment Variables Explanation:**
- `PORT`: Port on which backend server runs
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens (change in production)
- `BORROW_DAYS`: Number of days allowed to borrow a book
- `FINE_PER_DAY`: Fine amount charged per day after due date

#### Step 3: Start Backend Server

**Development Mode** (with auto-reload):
```bash
npm run dev
```

**Production Mode**:
```bash
npm start
```

The backend will be available at: `http://localhost:5000`

---

### 3. Frontend Setup

#### Step 1: Navigate to Frontend Directory
```bash
cd ../frontend
```

#### Step 2: Install Dependencies
```bash
npm install
```

#### Step 3: Configure Environment Variables

Ensure `.env` file exists:

```env
VITE_API_URL=http://localhost:5000/api
```

**Environment Variables Explanation:**
- `VITE_API_URL`: Backend API base URL

#### Step 4: Start Frontend Development Server

```bash
npm run dev
```

The frontend will typically run at: `http://localhost:5173`

#### Step 5: Build for Production (Optional)

```bash
npm run build
npm run preview
```

---

## 🔐 Login Instructions

The Smart Library System has role-based authentication. Access the application at the provided frontend URL and select your role.

### 🔗 Access the Application

**Frontend URL**: http://localhost:5173

### 📍 Login Page
Navigate to: **http://localhost:5173/**

On the login page, select your role from the dropdown:

### 👨‍🎓 Student Login
- **Role**: Student
- **Purpose**: Borrow books, view borrowed history, pay fines, make reservations
- **Redirect After Login**: http://localhost:5173/student

### 👨‍💼 Librarian Login
- **Role**: Librarian
- **Purpose**: Approve student registrations, process book issues/returns, manage fines
- **Redirect After Login**: http://localhost:5173/librarian

### 🛡️ Admin Login
- **Role**: Admin
- **Purpose**: Manage users, configure system settings, generate reports
- **Redirect After Login**: http://localhost:5173/admin

### 📝 Student Signup
- Visit: **http://localhost:5173/signup**
- Fill in the registration form
- Wait for librarian/admin approval before login

---

## 📂 Project Structure

```
Smart-Library-System/
├── backend/                          # Express.js backend
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── controllers/                 # Route handlers
│   │   ├── authController.js        # Authentication logic
│   │   ├── adminController.js       # Admin operations
│   │   ├── librarianController.js   # Librarian operations
│   │   ├── studentController.js     # Student operations
│   │   ├── bookController.js        # Book management
│   │   ├── reservationController.js # Reservations
│   │   └── fineController.js        # Fine management
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verification
│   │   └── roleMiddleware.js        # Role-based access
│   ├── models/                      # Mongoose schemas
│   │   ├── Student.js
│   │   ├── Admin.js
│   │   ├── Librarian.js
│   │   ├── Book.js
│   │   ├── BorrowHistory.js
│   │   ├── Fine.js
│   │   └── Reservation.js
│   ├── routes/                      # API endpoints
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── librarianRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── bookRoutes.js
│   │   └── reservationRoutes.js
│   ├── utils/
│   │   └── fineCalculator.js        # Fine calculation logic
│   ├── .env                         # Environment variables
│   ├── package.json
│   └── server.js                    # Entry point
│
├── frontend/                         # React + TypeScript frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.ts             # API client configuration
│   │   ├── components/              # Reusable components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── layouts/
│   │   │   └── MainLayout.tsx       # Main layout wrapper
│   │   ├── pages/                   # Page components
│   │   │   ├── Login.tsx            # Login page
│   │   │   ├── Signup.tsx           # Signup page
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Books.tsx
│   │   │   ├── Scanner.tsx          # QR code scanner
│   │   │   ├── IssueReturn.tsx
│   │   │   ├── admin/
│   │   │   │   └── AdminDashboard.tsx
│   │   │   ├── librarian/
│   │   │   │   └── LibrarianDashboard.tsx
│   │   │   └── student/
│   │   │       └── StudentDashboard.tsx
│   │   ├── App.tsx                  # Main app component
│   │   ├── main.tsx                 # React entry point
│   │   └── index.css                # Global styles
│   ├── index.html
│   ├── .env                         # Environment variables
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── README.md                         # This file
```

---

## 🔌 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /register` - Student registration
- `POST /login` - User login
- `POST /logout` - User logout

### Book Routes (`/api/books`)
- `GET /` - Get all books
- `GET /:id` - Get book details
- `POST /` - Add new book (Librarian/Admin)
- `PUT /:id` - Update book (Librarian/Admin)
- `DELETE /:id` - Delete book (Admin)
- `POST /borrow/:bookId` - Borrow a book
- `POST /return/:bookId` - Return a book

### Student Routes (`/api/students`)
- `GET /profile` - Get student profile
- `GET /borrowed` - View borrowed books
- `GET /fines` - View outstanding fines
- `PUT /profile` - Update profile

### Reservation Routes (`/api/reservations`)
- `POST /` - Create reservation
- `GET /` - View reservations
- `DELETE /:id` - Cancel reservation

### Librarian Routes (`/api/librarians`)
- `GET /pending-students` - View pending student approvals
- `PUT /approve-student/:studentId` - Approve student registration
- `GET /statistics` - View library statistics

### Admin Routes (`/api/admins`)
- `GET /users` - Manage all users
- `DELETE /users/:id` - Remove user
- `GET /settings` - System settings
- `PUT /settings` - Update settings

---

## 🐛 Troubleshooting

### MongoDB Connection Issues
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Ensure MongoDB is running
```bash
# Windows
mongod

# Mac/Linux
brew services start mongodb-community
# or
mongod --config /usr/local/etc/mongod.conf
```

### Frontend Cannot Connect to Backend
```
Error: Failed to fetch from http://localhost:5000/api
```
**Solution**: 
- Verify backend is running on port 5000
- Check `.env` file in frontend folder has correct `VITE_API_URL`
- Ensure CORS is enabled in backend

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: 
```bash
# Kill process using port 5000
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

### Dependencies Not Installing
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

---

## 📊 Database Schema

### User Models
- **Student**: Name, email, password, enrollmentNo, status
- **Librarian**: Name, email, password
- **Admin**: Name, email, password

### Library Models
- **Book**: Title, author, category, ISBN, quantity, available
- **BorrowHistory**: Student, book, borrowDate, dueDate, returnDate
- **Reservation**: Student, book, reservationDate, status
- **Fine**: Student, amount, dueDate, status

---

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcryptjs
- ✅ Role-based access control (RBAC)
- ✅ Protected routes on frontend
- ✅ CORS enabled for secure requests
- ✅ Input validation on backend

---

## 📝 Environment Variables Summary

### Backend `.env`
```env
PORT=5000                                          # Server port
MONGO_URI=mongodb://127.0.0.1:27017/smart_library # Database URL
JWT_SECRET=supersecretkey                         # JWT secret (change in production)
BORROW_DAYS=14                                    # Borrowing period
FINE_PER_DAY=5                                    # Daily fine amount
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api            # Backend API URL
```

---

## 🚀 Deployment

### Backend Deployment (Heroku Example)
```bash
# Create Heroku app
heroku create your-app-name

# Set environment variables
heroku config:set MONGO_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_secret_key

# Deploy
git push heroku main
```

### Frontend Deployment (Vercel Example)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

---

## 📞 Support & Contact

- 🐛 Report Issues: Create an issue in the repository
- 💬 For questions: Open a discussion
- 📧 Email support available

---

## 📄 License

This project is licensed under the ISC License.

---

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)
- [JWT Authentication](https://jwt.io/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vite Documentation](https://vitejs.dev/)

---

## ✨ Contributors

This Smart Library System was built as a comprehensive full-stack application showcasing modern web development practices.

---

## 🗓️ Last Updated

March 31, 2026

---

**Happy Learning! 📚✨**