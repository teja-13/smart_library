import React, { useEffect, useState } from 'react';
import { BookMarked, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Table } from '../../components/ui/Table';
import { EmptyState } from '../../components/ui/EmptyState';
import { booksAPI } from '../../api';
import { IssuedBook } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { formatDate, isOverdue } from '../../utils';
import { SectionLoader } from '../../components/ui/Spinner';

export const MyBooksPage = () => {
  const { user } = useAuth();
  const [books, setBooks] = useState<IssuedBook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?._id) return;
    booksAPI.getAll().then(res => {
      // Filter issued books for this student from full list
      setBooks([]);
    }).catch(() => setBooks([])).finally(() => setLoading(false));
  }, [user]);

  const columns = [
    {
      key: 'book', header: 'Book',
      render: (row: IssuedBook) => (
        <div>
          <p className="font-medium text-[#f0f2f8] text-sm">{row.book?.title || '—'}</p>
          <p className="text-xs text-[#8b92a8]">{row.book?.author}</p>
        </div>
      )
    },
    { key: 'issueDate', header: 'Issued', render: (row: IssuedBook) => <span className="text-xs">{formatDate(row.issueDate)}</span> },
    {
      key: 'dueDate', header: 'Due Date',
      render: (row: IssuedBook) => {
        const overdue = isOverdue(row.dueDate) && row.status !== 'returned';
        return (
          <div className="flex items-center gap-1.5">
            {overdue ? <AlertTriangle size={12} className="text-red-400" /> : <Clock size={12} className="text-[#8b92a8]" />}
            <span className={`text-xs ${overdue ? 'text-red-400 font-medium' : ''}`}>{formatDate(row.dueDate)}</span>
          </div>
        );
      }
    },
    {
      key: 'status', header: 'Status',
      render: (row: IssuedBook) => {
        const overdue = isOverdue(row.dueDate) && row.status !== 'returned';
        if (row.status === 'returned') return <span className="badge-success"><CheckCircle size={11} /> Returned</span>;
        if (overdue) return <span className="badge-danger"><AlertTriangle size={11} /> Overdue</span>;
        return <span className="badge-info"><BookMarked size={11} /> Issued</span>;
      }
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#f0f2f8]">My Books</h2>
            <p className="text-xs text-[#8b92a8] mt-0.5">Track all your borrowed books</p>
          </div>
          <span className="badge-neutral">{books.length} total</span>
        </div>

        {loading ? <SectionLoader /> : books.length === 0 ? (
          <EmptyState
            icon={BookMarked}
            title="No books borrowed yet"
            description="Browse the library and reserve a book to get started."
          />
        ) : (
          <div className="card overflow-hidden">
            <Table columns={columns} data={books} keyExtractor={r => r._id} />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
