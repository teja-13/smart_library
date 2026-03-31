import { format, formatDistanceToNow, isPast } from 'date-fns';

export const formatDate = (date: string) =>
  format(new Date(date), 'MMM dd, yyyy');

export const formatRelative = (date: string) =>
  formatDistanceToNow(new Date(date), { addSuffix: true });

export const isOverdue = (dueDate: string) =>
  isPast(new Date(dueDate));

export const getInitials = (name: string) =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const classNames = (...classes: (string | boolean | undefined)[]) =>
  classes.filter(Boolean).join(' ');

export const truncate = (str: string, len: number) =>
  str.length > len ? str.slice(0, len) + '…' : str;

export const getErrorMessage = (err: unknown): string => {
  const e = err as { response?: { data?: { message?: string } }; message?: string };
  return e?.response?.data?.message || e?.message || 'An error occurred';
};

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
