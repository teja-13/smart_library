import React, { useState } from 'react';
import { ScanLine, BookOpen, RotateCcw, User, Hash, Camera } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { BarcodeScanner } from '../../components/barcode/BarcodeScanner';
import { booksAPI } from '../../api';
import { getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

type Mode = 'issue' | 'return';
type InputMode = 'manual' | 'barcode';

export const IssueReturnPage = () => {
  const [mode, setMode] = useState<Mode>('issue');
  const [inputMode, setInputMode] = useState<InputMode>('manual');
  const [form, setForm] = useState({ bookId: '', studentId: '', isbn: '', rollNumber: '' });
  const [loading, setLoading] = useState(false);
  const [scanTarget, setScanTarget] = useState<'isbn' | 'roll' | null>(null);

  const handleManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'issue') {
        await booksAPI.issue(form.bookId, form.studentId);
        toast.success('Book issued successfully!');
      } else {
        await booksAPI.return(form.bookId, form.studentId);
        toast.success('Book returned successfully!');
      }
      setForm({ bookId: '', studentId: '', isbn: '', rollNumber: '' });
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  const handleBarcode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'issue') {
        await booksAPI.issueBarcode(form.isbn, form.rollNumber);
        toast.success('Book issued via barcode!');
      } else {
        await booksAPI.returnBarcode(form.isbn, form.rollNumber);
        toast.success('Book returned via barcode!');
      }
      setForm({ bookId: '', studentId: '', isbn: '', rollNumber: '' });
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  const handleScan = (value: string) => {
    if (scanTarget === 'isbn') setForm(f => ({ ...f, isbn: value }));
    else if (scanTarget === 'roll') setForm(f => ({ ...f, rollNumber: value }));
    setScanTarget(null);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl space-y-5">
        {/* Mode selector */}
        <div className="flex gap-2 p-1 bg-white/[0.04] rounded-xl border border-white/[0.06]">
          {(['issue', 'return'] as Mode[]).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium capitalize transition-all ${mode === m ? 'bg-ink-600 text-white shadow-glow-sm' : 'text-[#8b92a8] hover:text-[#f0f2f8]'}`}>
              {m === 'issue' ? <><BookOpen size={14} className="inline mr-2" />Issue Book</> : <><RotateCcw size={14} className="inline mr-2" />Return Book</>}
            </button>
          ))}
        </div>

        {/* Input mode selector */}
        <div className="flex gap-2">
          {(['manual', 'barcode'] as InputMode[]).map(m => (
            <button key={m} onClick={() => setInputMode(m)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${inputMode === m ? 'border-ink-500/40 bg-ink-500/10 text-ink-400' : 'border-white/[0.06] text-[#8b92a8] hover:text-[#f0f2f8]'}`}>
              {m === 'barcode' ? <><ScanLine size={14} className="inline mr-1.5" />Barcode</> : 'Manual ID'}
            </button>
          ))}
        </div>

        {/* Form card */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${mode === 'issue' ? 'bg-ink-500/10 border border-ink-500/20' : 'bg-emerald-500/10 border border-emerald-500/20'}`}>
              {mode === 'issue' ? <BookOpen size={18} className="text-ink-400" /> : <RotateCcw size={18} className="text-emerald-400" />}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#f0f2f8] capitalize">{mode} Book — {inputMode === 'barcode' ? 'Barcode' : 'Manual'}</h3>
              <p className="text-xs text-[#8b92a8]">{inputMode === 'barcode' ? 'Scan ISBN and student roll barcode' : 'Enter book and student IDs manually'}</p>
            </div>
          </div>

          {inputMode === 'manual' ? (
            <form onSubmit={handleManual} className="space-y-4">
              <div>
                <label className="label">Book ID</label>
                <div className="relative">
                  <Hash size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
                  <input className="input pl-10" required placeholder="MongoDB Book _id" value={form.bookId} onChange={e => setForm(f => ({ ...f, bookId: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="label">Student ID</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
                  <input className="input pl-10" required placeholder="MongoDB Student _id" value={form.studentId} onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} />
                </div>
              </div>
              <button type="submit" disabled={loading} className={`w-full justify-center ${mode === 'issue' ? 'btn-primary' : 'bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-5 py-2.5 rounded-xl transition-all flex items-center gap-2'} disabled:opacity-60`}>
                {loading ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <>{mode === 'issue' ? <BookOpen size={15} /> : <RotateCcw size={15} />} Confirm {mode === 'issue' ? 'Issue' : 'Return'}</>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleBarcode} className="space-y-4">
              <div>
                <label className="label">Book ISBN</label>
                <div className="flex gap-2">
                  <input className="input flex-1" required placeholder="ISBN (scan or type)" value={form.isbn} onChange={e => setForm(f => ({ ...f, isbn: e.target.value }))} />
                  <button type="button" onClick={() => setScanTarget('isbn')} className="btn-secondary px-3">
                    <Camera size={15} />
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Student Roll Number</label>
                <div className="flex gap-2">
                  <input className="input flex-1" required placeholder="Roll number (scan or type)" value={form.rollNumber} onChange={e => setForm(f => ({ ...f, rollNumber: e.target.value }))} />
                  <button type="button" onClick={() => setScanTarget('roll')} className="btn-secondary px-3">
                    <Camera size={15} />
                  </button>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-[#8b92a8] flex items-center gap-2">
                <ScanLine size={13} className="text-ink-400 flex-shrink-0" />
                Click the camera icon to open the scanner for each field
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-60">
                {loading ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <><ScanLine size={15} /> Confirm via Barcode</>}
              </button>
            </form>
          )}
        </div>
      </div>

      <BarcodeScanner
        open={!!scanTarget}
        onClose={() => setScanTarget(null)}
        onScan={handleScan}
        label={scanTarget === 'isbn' ? 'Scan Book ISBN' : 'Scan Student ID'}
      />
    </DashboardLayout>
  );
};
