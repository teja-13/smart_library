import React from 'react';
import { Book as BookIcon, User, Hash, CheckCircle, XCircle, Bookmark } from 'lucide-react';
import { Book } from '../../types';
import { truncate } from '../../utils';

interface BookCardProps {
  book: Book;
  actions?: React.ReactNode;
  compact?: boolean;
}

export const BookCard = ({ book, actions, compact }: BookCardProps) => {
  const available = book.available > 0;

  return (
    <div className="card card-hover p-5 flex flex-col gap-4 animate-slide-up">
      <div className="flex gap-4">
        {/* Cover placeholder */}
        <div className="flex-shrink-0 w-14 h-20 rounded-lg bg-gradient-to-br from-ink-700/60 to-ink-900/60 border border-ink-500/20 flex items-center justify-center overflow-hidden">
          {book.coverImage ? (
            <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
          ) : (
            <BookIcon size={20} className="text-ink-400" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-[#f0f2f8] leading-snug mb-1 line-clamp-2">
            {book.title}
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-[#8b92a8] mb-2">
            <User size={11} />
            <span className="truncate">{book.author}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#4a5168] font-mono">
            <Hash size={10} />
            <span>{book.isbn}</span>
          </div>
        </div>
      </div>

      {!compact && (
        <>
          {book.description && (
            <p className="text-xs text-[#8b92a8] leading-relaxed">
              {truncate(book.description, 100)}
            </p>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {available ? (
                <><CheckCircle size={13} className="text-emerald-400" /><span className="text-xs text-emerald-400 font-medium">{book.available} available</span></>
              ) : (
                <><XCircle size={13} className="text-red-400" /><span className="text-xs text-red-400 font-medium">Unavailable</span></>
              )}
            </div>
            {book.category && (
              <span className="badge-neutral text-xs">{book.category}</span>
            )}
          </div>
        </>
      )}

      {actions && <div className="flex gap-2 pt-1 border-t border-white/[0.04]">{actions}</div>}
    </div>
  );
};
