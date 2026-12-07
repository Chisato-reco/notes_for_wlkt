import { useState, useEffect, useMemo, useRef } from 'react';
import { FileText, FileType2, Search, X } from 'lucide-react';
import { NoteItem } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  items: NoteItem[];
  onClose: () => void;
  onSelect: (id: string) => void;
}

export function SearchModal({ isOpen, items, onClose, onSelect }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items.filter((item) => {
      const hay = [
        item.title,
        item.course,
        item.summary,
        item.tags.join(' '),
        item.headings.map((h) => h.text).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      onSelect(results[selectedIndex].id);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="search-modal" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className="search-modal-input-row">
          <Search size={17} style={{ color: 'var(--ink-muted)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索课程、笔记标题或大纲关键词..."
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="关闭搜索">
            <X size={16} />
          </button>
        </div>

        <div className="search-results">
          {results.length === 0 ? (
            <div className="empty-state">没有找到与 “{query}” 匹配的笔记</div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`search-result-item ${idx === selectedIndex ? 'selected' : ''}`}
                onClick={() => {
                  onSelect(item.id);
                  onClose();
                }}
              >
                <div>
                  <div className="search-result-title">{item.title}</div>
                  <div className="search-result-sub">
                    {item.course}
                    {item.folderPath ? ` / ${item.folderPath}` : ''} · {item.sizeFormatted}
                  </div>
                </div>
                {item.type === 'pdf' ? (
                  <FileType2 size={16} style={{ color: 'var(--accent-seal)', flexShrink: 0 }} />
                ) : (
                  <FileText size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
