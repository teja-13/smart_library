# LibraryOS — Smart Library Management Frontend

A premium, modern frontend for the Smart Library Management System built with React + TypeScript + Tailwind CSS.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

App runs at: http://localhost:5173

## 🔧 Configuration

Backend URL is set in `src/api/index.ts`:
```ts
const BASE_URL = 'http://localhost:5000/api';
```
Change this if your backend runs on a different port.

## 📁 Project Structure

```
src/
├── api/           # Axios API client + all endpoint functions
├── components/
│   ├── ui/        # Reusable UI: Table, Modal, StatCard, BookCard, Avatar…
│   ├── layout/    # Sidebar, Topbar
│   └── barcode/   # BarcodeScanner (html5-qrcode)
├── contexts/      # AuthContext (JWT storage + role)
├── hooks/         # useDebounce, useFetch, usePagination
├── layouts/       # DashboardLayout, AuthLayout
├── pages/
│   ├── auth/      # LoginPage, SignupPage
│   ├── student/   # Dashboard, BrowseBooks, MyBooks, Fines, Reservations, Profile
│   ├── librarian/ # Dashboard, BookManagement, IssueReturn, StudentManagement
│   └── admin/     # Dashboard, Books, Students, Librarians, Admins, Fines
├── types/         # TypeScript interfaces
└── utils/         # Date helpers, formatting, error extraction
```

## 👥 Roles & Dashboards

| Role | Default Route | Capabilities |
|------|---------------|-------------|
| Student | /student | Browse books, view issued books, fines, reservations |
| Librarian | /librarian | Manage books, issue/return (manual + barcode), approve students |
| Admin | /admin | Full system access — all of the above + manage librarians/admins |

## 📷 Barcode Scanning

The `BarcodeScanner` component uses `html5-qrcode`. Camera access is required.
Supports:
- Scanning book ISBN → auto-fills ISBN field
- Scanning student ID barcode → auto-fills roll number field
- Both manual entry and camera scan in Issue/Return page

## 🔐 Auth Flow

1. JWT stored in `localStorage` as `token`
2. User object stored as `user`
3. Axios interceptor auto-attaches `Authorization: Bearer <token>`
4. 401 responses auto-logout and redirect to `/login`
5. Route protection via `ProtectedRoute` with role checks

## 🎨 Design System

- **Font**: Sora (body), JetBrains Mono (code/numbers)  
- **Colors**: Deep navy background (#0d1117), ink-violet accent (#7660f9)
- **Dark mode**: Always-on dark theme
- **Animations**: fade-in, slide-up, smooth transitions

## 📦 Key Dependencies

- `react-router-dom` — routing
- `axios` — HTTP client
- `html5-qrcode` — barcode/QR scanning
- `react-hot-toast` — toast notifications
- `lucide-react` — icons
- `date-fns` — date formatting
- `clsx` — conditional classnames
