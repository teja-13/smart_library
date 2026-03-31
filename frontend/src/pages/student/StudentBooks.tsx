import React, { useState, useEffect, useCallback } from 'react';
import { BookOpen, Plus, Bookmark } from 'lucide-react';
import { booksAPI, reservationsAPI } from '../../api';
import { Book } from '../../types';
import { BookCard } from '../../components/ui/BookCard';
import { SearchBar } from '../../components/ui/SearchBar';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionLoader } from '../../components/ui/Spinner';
import { useDebounce } from '../../hooks';
import { useAuth } from '../../contexts/AuthContext';
import { getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

const LIMIT = 12;

export const StudentBooks = () => {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const debouncedSearch = useDebounce(search, 400);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await booksAPI.getAll(debouncedSearch || undefined, page, LIMIT);
      const d = res.data;
      setBooks(Array.isArray(d) ? d : d.books || d.data || []);
      setTotal(d.total || (Array.isArray(d) ? d.length : 0));
    } catch {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => { setPage(1); }, [debouncedSearch]);
  useEffect(() => { load(); }, [load]);

  const handleReserve = async (book: Book) => {
    if (!user) return;
    try {
      await reservationsAPI.reserve(book._id, user._id);
      toast.success(`Reserved "${book.title}"`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-[#f0f2f8]">Browse Books</h1>
          <p className="text-sm text-[#8b92a8] mt-1">{total} books in collection</p>
        </div>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search title, author, ISBN..."
          className="w-full sm:w-72"
        />
      </div>

      {loading ? (
        <SectionLoader />
      ) : books.length === 0 ? (
        <EmptyState icon={BookOpen} title="No books found" description="Try a different search term." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {books.map(book => (
              <BookCard
                key={book._id}
                book={book}
                actions={
                  book.available === 0 ? (
                    <button
                      onClick={() => handleReserve(book)}
                      className="btn-secondary text-xs py-1.5 px-3 flex-1 justify-center"
                    >
                      <Bookmark size={12} /> Reserve
                    </button>
                  ) : (
                    <span className="badge-success text-xs w-full justify-center py-1.5">Available</span>
                  )
                }
              />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};
