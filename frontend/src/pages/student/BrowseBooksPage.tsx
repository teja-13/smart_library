import React, { useState, useEffect, useCallback } from 'react';
import { Search, BookOpen, Bookmark, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { BookCard } from '../../components/ui/BookCard';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { SectionLoader } from '../../components/ui/Spinner';
import { booksAPI, reservationsAPI } from '../../api';
import { Book } from '../../types';
import { useDebounce } from '../../hooks';
import { useAuth } from '../../contexts/AuthContext';
import { getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

export const BrowseBooksPage = () => {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [reserving, setReserving] = useState<string | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const debouncedSearch = useDebounce(search, 400);
  const limit = 12;

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await booksAPI.getAll(debouncedSearch, page, limit);
      const data = res.data;
      setBooks(Array.isArray(data) ? data : data.books || []);
      setTotal(typeof data.total === 'number' ? data.total : (Array.isArray(data) ? data.length : 0));
    } catch {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  const handleReserve = async (book: Book) => {
    if (!user?._id) return;
    setReserving(book._id);
    try {
      await reservationsAPI.reserve(book._id, user._id);
      toast.success('Book reserved successfully!');
      setSelectedBook(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setReserving(null);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <DashboardLayout>
      <div className="space-y-5">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4a5168]" />
          <input
            className="input pl-11 h-11 text-base"
            placeholder="Search by title, author, or ISBN…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {loading && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <span className="w-4 h-4 border-2 border-white/10 border-t-ink-500 rounded-full animate-spin block" />
            </div>
          )}
        </div>

        {/* Results info */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-[#8b92a8]">
            {loading ? 'Searching…' : `${total} book${total !== 1 ? 's' : ''} found`}
          </p>
          <button onClick={fetchBooks} className="flex items-center gap-1.5 text-xs text-[#8b92a8] hover:text-[#f0f2f8] transition-colors">
            <RefreshCw size={12} /> Refresh
          </button>
        </div>

        {/* Books grid */}
        {loading ? <SectionLoader /> : books.length === 0 ? (
          <EmptyState icon={BookOpen} title="No books found" description="Try a different search term or browse all books." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {books.map(book => (
              <BookCard key={book._id} book={book} actions={
                <>
                  <button onClick={() => setSelectedBook(book)}
                    className="btn-secondary flex-1 justify-center text-xs py-2">
                    <Bookmark size={13} /> Reserve
                  </button>
                </>
              } />
            ))}
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Reserve modal */}
      <Modal open={!!selectedBook} onClose={() => setSelectedBook(null)} title="Reserve Book" size="sm">
        {selectedBook && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <h4 className="font-semibold text-[#f0f2f8] text-sm">{selectedBook.title}</h4>
              <p className="text-xs text-[#8b92a8] mt-1">{selectedBook.author}</p>
              <div className="flex items-center gap-2 mt-3">
                {selectedBook.available > 0
                  ? <span className="badge-success">Available ({selectedBook.available})</span>
                  : <span className="badge-danger">Unavailable — will be queued</span>}
              </div>
            </div>
            <p className="text-xs text-[#8b92a8]">
              {selectedBook.available > 0
                ? 'This book is available. Reserving will hold it for you.'
                : 'You will be added to the waiting queue and notified when available.'}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setSelectedBook(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={() => handleReserve(selectedBook)} disabled={!!reserving}
                className="btn-primary flex-1 justify-center disabled:opacity-60">
                {reserving ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : 'Confirm Reserve'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};
