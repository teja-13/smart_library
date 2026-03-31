import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, BookOpen, Search as SearchIcon, Hash } from 'lucide-react';
import { booksAPI } from '../../api';
import { Book } from '../../types';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { SearchBar } from '../../components/ui/SearchBar';
import { Pagination } from '../../components/ui/Pagination';
import { Spinner } from '../../components/ui/Spinner';
import { useDebounce } from '../../hooks';
import { getErrorMessage, truncate } from '../../utils';
import toast from 'react-hot-toast';

const LIMIT = 10;

const emptyForm = { title: '', author: '', isbn: '', category: '', quantity: 1, description: '', publishedYear: '', publisher: '' };

export const LibrarianBooks = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formLoading, setFormLoading] = useState(false);
  const [isbnLookup, setIsbnLookup] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const debouncedSearch = useDebounce(search, 400);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await booksAPI.getAll(debouncedSearch || undefined, page, LIMIT);
      const d = res.data;
      setBooks(Array.isArray(d) ? d : d.books || d.data || []);
      setTotal(d.total || (Array.isArray(d) ? d.length : 0));
    } catch { toast.error('Failed to load books'); }
    finally { setLoading(false); }
  }, [debouncedSearch, page]);

  useEffect(() => { setPage(1); }, [debouncedSearch]);
  useEffect(() => { load(); }, [load]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleISBNLookup = async () => {
    if (!isbnLookup.trim()) return;
    setLookingUp(true);
    try {
      const res = await booksAPI.getByISBN(isbnLookup.trim());
      const b = res.data;
      setForm(f => ({
        ...f,
        title: b.title || f.title,
        author: b.author || f.author,
        isbn: isbnLookup.trim(),
        description: b.description || f.description,
        publishedYear: b.publishedYear || f.publishedYear,
        publisher: b.publisher || f.publisher,
        category: b.category || f.category,
      }));
      toast.success('Book details fetched from Google Books!');
    } catch { toast.error('ISBN not found in Google Books'); }
    finally { setLookingUp(false); }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      await booksAPI.add({ ...form, quantity: Number(form.quantity), available: Number(form.quantity) });
      toast.success('Book added successfully!');
      setAddOpen(false);
      setForm(emptyForm);
      setIsbnLookup('');
      load();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setFormLoading(false); }
  };

  const handleDelete = async (book: Book) => {
    if (!confirm(`Delete "${book.title}"?`)) return;
    try {
      await booksAPI.delete(book._id);
      toast.success('Book removed');
      load();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const columns = [
    {
      key: 'title', header: 'Book',
      render: (b: Book) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-10 rounded-md bg-gradient-to-br from-ink-700/60 to-ink-900/60 border border-ink-500/20 flex items-center justify-center flex-shrink-0">
            <BookOpen size={11} className="text-ink-400" />
          </div>
          <div>
            <p className="font-medium text-[#f0f2f8]">{truncate(b.title, 40)}</p>
            <p className="text-[11px] text-[#8b92a8]">{b.author}</p>
          </div>
        </div>
      )
    },
    { key: 'isbn', header: 'ISBN', render: (b: Book) => <span className="font-mono text-xs text-[#8b92a8]">{b.isbn}</span> },
    { key: 'category', header: 'Category', render: (b: Book) => b.category ? <span className="badge-neutral">{b.category}</span> : <span className="text-[#4a5168]">—</span> },
    {
      key: 'available', header: 'Stock',
      render: (b: Book) => (
        <span className={b.available > 0 ? 'badge-success' : 'badge-danger'}>{b.available}/{b.quantity}</span>
      )
    },
    {
      key: 'actions', header: '',
      render: (b: Book) => (
        <button onClick={() => handleDelete(b)} className="p-1.5 rounded-lg text-[#4a5168] hover:text-red-400 hover:bg-red-500/10 transition-all">
          <Trash2 size={14} />
        </button>
      )
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-[#f0f2f8]">Book Management</h1>
          <p className="text-sm text-[#8b92a8] mt-1">{total} books in collection</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <SearchBar value={search} onChange={setSearch} placeholder="Search books..." className="flex-1 sm:w-64" />
          <button onClick={() => setAddOpen(true)} className="btn-primary text-sm whitespace-nowrap">
            <Plus size={15} /> Add Book
          </button>
        </div>
      </div>

      <Table columns={columns} data={books} loading={loading} keyExtractor={b => b._id} emptyMessage="No books found" />
      <Pagination page={page} totalPages={Math.ceil(total / LIMIT)} onPageChange={setPage} />

      {/* Add Book Modal */}
      <Modal open={addOpen} onClose={() => { setAddOpen(false); setForm(emptyForm); setIsbnLookup(''); }} title="Add New Book" size="lg">
        {/* ISBN Lookup */}
        <div className="mb-6 p-4 rounded-xl bg-ink-500/5 border border-ink-500/15">
          <label className="label">Quick Lookup by ISBN</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4a5168]" />
              <input
                value={isbnLookup}
                onChange={e => setIsbnLookup(e.target.value)}
                placeholder="Enter ISBN to auto-fill from Google Books"
                className="input pl-9 text-sm"
                onKeyDown={e => e.key === 'Enter' && handleISBNLookup()}
              />
            </div>
            <button onClick={handleISBNLookup} disabled={lookingUp} className="btn-secondary text-sm whitespace-nowrap">
              {lookingUp ? <Spinner size="sm" /> : <><SearchIcon size={14} /> Lookup</>}
            </button>
          </div>
        </div>

        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Title *</label>
              <input value={form.title} onChange={set('title')} placeholder="Book title" required className="input" />
            </div>
            <div>
              <label className="label">Author *</label>
              <input value={form.author} onChange={set('author')} placeholder="Author name" required className="input" />
            </div>
            <div>
              <label className="label">ISBN *</label>
              <input value={form.isbn} onChange={set('isbn')} placeholder="978-..." required className="input" />
            </div>
            <div>
              <label className="label">Category</label>
              <input value={form.category} onChange={set('category')} placeholder="e.g. Fiction" className="input" />
            </div>
            <div>
              <label className="label">Quantity *</label>
              <input type="number" min={1} value={form.quantity} onChange={set('quantity')} required className="input" />
            </div>
            <div>
              <label className="label">Publisher</label>
              <input value={form.publisher} onChange={set('publisher')} placeholder="Publisher name" className="input" />
            </div>
            <div>
              <label className="label">Published Year</label>
              <input value={form.publishedYear} onChange={set('publishedYear')} placeholder="2024" className="input" />
            </div>
            <div className="col-span-2">
              <label className="label">Description</label>
              <textarea value={form.description} onChange={set('description')} placeholder="Brief description..." rows={3} className="input resize-none" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={formLoading} className="btn-primary flex-1 justify-center">
              {formLoading ? <Spinner size="sm" /> : 'Add Book'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
