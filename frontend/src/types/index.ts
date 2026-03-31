export type Role = 'student' | 'librarian' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  rollNumber?: string;
  approved?: boolean;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  category?: string;
  quantity: number;
  available: number;
  coverImage?: string;
  description?: string;
  publishedYear?: number;
  publisher?: string;
  createdAt?: string;
}

export interface IssuedBook {
  _id: string;
  book: Book;
  student: User;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'issued' | 'returned' | 'overdue';
}

export interface Fine {
  _id: string;
  student: User;
  issuedBook: IssuedBook;
  amount: number;
  paid: boolean;
  paidAt?: string;
  createdAt: string;
}

export interface Reservation {
  _id: string;
  book: Book;
  student: User;
  status: 'pending' | 'fulfilled' | 'cancelled';
  createdAt: string;
  position?: number;
}

export interface Librarian {
  _id: string;
  name: string;
  email: string;
  role: 'librarian';
  createdAt?: string;
}

export interface Admin {
  _id: string;
  name: string;
  email: string;
  role: 'admin';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiError {
  message: string;
  status?: number;
}

export interface DashboardStats {
  totalBooks: number;
  issuedBooks: number;
  totalStudents: number;
  pendingFines: number;
  pendingApprovals?: number;
  overdueBooks?: number;
  totalReservations?: number;
}
