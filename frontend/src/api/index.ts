import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: { name: string; email: string; password: string; rollNumber?: string }) =>
    api.post('/auth/register', data),
};

// ─── BOOKS ────────────────────────────────────────────────────────────────────
export const booksAPI = {
  getAll: (search?: string, page = 1, limit = 12) =>
    api.get('/books', { params: { search, page, limit } }),
  add: (data: Partial<import('../types').Book>) =>
    api.post('/books', data),
  delete: (id: string) =>
    api.delete(`/books/${id}`),
  issue: (bookId: string, studentId: string) =>
    api.post('/books/issue', { bookId, studentId }),
  return: (bookId: string, studentId: string) =>
    api.post('/books/return', { bookId, studentId }),
  issueBarcode: (isbn: string, rollNumber: string) =>
    api.post('/books/issue/barcode', { isbn, rollNumber }),
  returnBarcode: (isbn: string, rollNumber: string) =>
    api.post('/books/return/barcode', { isbn, rollNumber }),
  getByISBN: (isbn: string) =>
    api.get(`/books/isbn/${isbn}`),
};

// ─── STUDENTS ─────────────────────────────────────────────────────────────────
export const studentsAPI = {
  getAll: () => api.get('/students'),
  approve: (id: string) => api.put(`/students/approve/${id}`),
  delete: (id: string) => api.delete(`/students/${id}`),
  getMyBooks: (studentId: string) => api.get(`/books/issued/${studentId}`),
};

// ─── LIBRARIANS ───────────────────────────────────────────────────────────────
export const librariansAPI = {
  getAll: () => api.get('/librarians'),
  add: (data: { name: string; email: string; password: string }) =>
    api.post('/librarians', data),
  delete: (id: string) => api.delete(`/librarians/${id}`),
};

// ─── ADMINS ───────────────────────────────────────────────────────────────────
export const adminsAPI = {
  getAll: () => api.get('/admins'),
  add: (data: { name: string; email: string; password: string }) =>
    api.post('/admins', data),
};

// ─── FINES ────────────────────────────────────────────────────────────────────
export const finesAPI = {
  getByStudent: (studentId: string) => api.get(`/fines/${studentId}`),
  pay: (id: string) => api.put(`/fines/pay/${id}`),
};

// ─── RESERVATIONS ─────────────────────────────────────────────────────────────
export const reservationsAPI = {
  reserve: (bookId: string, studentId: string) =>
    api.post('/reservations', { bookId, studentId }),
  getQueue: (bookId: string) => api.get(`/reservations/${bookId}`),
  getAll: (status?: string) => api.get('/reservations', { params: status ? { status } : undefined }),
  getByStudent: (studentId: string) => api.get(`/reservations/student/${studentId}`),
  accept: (id: string) => api.put(`/reservations/${id}/accept`),
  cancel: (id: string) => api.delete(`/reservations/${id}`),
};
