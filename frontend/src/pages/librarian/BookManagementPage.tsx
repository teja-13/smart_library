import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Trash2, BookOpen, Hash, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Modal } from '../../components/ui/Modal';
import { Table } from '../../components/ui/Table';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionLoader } from '../../components/ui/Spinner';
import { Pagination } from '../../components/ui/Pagination';
import { booksAPI } from '../../api';
import { Book } from '../../types';
import { useDebounce } from '../../hooks';
import { getErrorMessage, truncate } from '../../utils';
import toast from 'react-hot-toast';

const emptyForm = { title: '', author: '', isbn: '', category: '', quantity: 1, description: '', publisher: '', publishedYear: new Date().getFullYear() };

export const BookManagementPage = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [isbnLoading, setIsbnLoading] = useState(false);
  const debouncedSearch = useDebounce(search, 400);
  const limit = 10;

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await booksAPI.getAll(debouncedSearch, page, limit);
      const data = res.data;
      setBooks(Array.isArray(data) ? data : data.books || []);
      setTotal(typeof data.total === 'number' ? data.total : (Array.isArray(data) ? data.length : 0));
    } catch { toast.error('Failed to load books'); }
    finally { setLoading(false); }
  }, [debouncedSearch, page]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  const handleFetchISBN = async () => {
    if (!form.isbn) return;
    setIsbnLoading(true);
    try {
      const res = await booksAPI.getByISBN(form.isbn);
      const book = res.data;
      setForm(f => ({ ...f, title: book.title || f.title, author: book.author || f.author, description: book.description || f.description, publisher: book.publisher || f.publisher, publishedYear: book.publishedYear || f.publishedYear }));
      toast.success('Book details fetched from Google Books!');
    } catch { toast.error('Could not fetch book details'); }
    finally { setIsbnLoading(false); }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await booksAPI.add(form);
      toast.success('Book added successfully!');
      setAddOpen(false);
      setForm(emptyForm);
      fetchBooks();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this book?')) return;
    setDeleting(id);
    try {
      await booksAPI.delete(id);
      toast.success('Book removed');
      fetchBooks();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setDeleting(null); }
  };

  const columns = [
    {
      key: 'title', header: 'Book',
      render: (row: Book) => (
        <div>
          <p className="font-medium text-[#f0f2f8] text-sm">{truncate(row.title, 40)}</p>
          <p className="text-xs text-[#8b92a8]">{row.author}</p>
        </div>
      )
    },
    { key: 'isbn', header: 'ISBN', render: (row: Book) => <span className="font-mono text-xs text-[#8b92a8]">{row.isbn}</span> },
    { key: 'category', header: 'Category', render: (row: Book) => <span className="badge-neutral text-xs">{row.category || '—'}</span> },
    {
      key: 'available', header: 'Stock',
      render: (row: Book) => (
        <div className="text-xs">
          <span className={row.available > 0 ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>{row.available}</span>
          <span className="text-[#4a5168]"> / {row.quantity}</span>
        </div>
      )
    },
    {
      key: 'actions', header: '',
      render: (row: Book) => (
        <button onClick={() => handleDelete(row._id)} disabled={deleting === row._id}
          className="btn-danger text-xs py-1.5 px-3">
          {deleting === row._id ? <span className="w-3 h-3 border border-red-400/30 border-t-red-400 rounded-full animate-spin" /> : <Trash2 size={13} />}
        </button>
      )
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
            <input className="input pl-10" placeholder="Search books…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button onClick={fetchBooks} className="btn-secondary text-sm"><RefreshCw size={14} /></button>
            <button onClick={() => setAddOpen(true)} className="btn-primary text-sm"><Plus size={15} /> Add Book</button>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#f0f2f8]">Book Catalog</h3>
            <span className="badge-neutral">{total} books</span>
          </div>
          {loading ? <SectionLoader /> : books.length === 0 ? (
            <EmptyState icon={BookOpen} title="No books found" description="Add your first book to get started." action={<button onClick={() => setAddOpen(true)} className="btn-primary text-sm"><Plus size={14} /> Add Book</button>} />
          ) : (
            <Table columns={columns} data={books} keyExtractor={r => r._id} />
          )}
        </div>
        <Pagination page={page} totalPages={Math.ceil(total / limit)} onPageChange={setPage} />
      </div>

      <Modal open={addOpen} onClose={() => { setAddOpen(false); setForm(emptyForm); }} title="Add New Book" size="lg">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="label">ISBN</label>
              <input className="input" placeholder="978-0-xxx-xxxx-x" value={form.isbn} onChange={e => setForm(f => ({ ...f, isbn: e.target.value }))} />
            </div>
            <div className="flex items-end">
              <button type="button" onClick={handleFetchISBN} disabled={!form.isbn || isbnLoading}
                className="btn-secondary text-xs py-3 disabled:opacity-50 whitespace-nowrap">
                {isbnLoading ? <span className="w-3 h-3 border border-white/20 border-t-white rounded-full animate-spin" /> : <><Hash size={13} /> Fetch</>}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Title *</label>
              <input className="input" required placeholder="Book title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div>
              <label className="label">Author *</label>
              <input className="input" required placeholder="Author name" value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <input className="input" placeholder="e.g. Science, Fiction" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} />
            </div>
            <div>
              <label className="label">Quantity *</label>
              <input className="input" type="number" min={1} required value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Publisher</label>
              <input className="input" placeholder="Publisher" value={form.publisher} onChange={e => setForm(f => ({ ...f, publisher: e.target.value }))} />
            </div>
            <div>
              <label className="label">Year</label>
              <input className="input" type="number" value={form.publishedYear} onChange={e => setForm(f => ({ ...f, publishedYear: parseInt(e.target.value) }))} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={3} placeholder="Brief description…" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setAddOpen(false); setForm(emptyForm); }} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center disabled:opacity-60">
              {saving ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <><Plus size={15} /> Add Book</>}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
