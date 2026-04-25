'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CadastroPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

/** Gera array de páginas visíveis com ellipsis: 1 ... 4 5 6 ... 20 */
function buildPages(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | 'ellipsis')[] = [];
  pages.push(1);
  if (current > 3) pages.push('ellipsis');

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);

  if (current < total - 2) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function CadastroPagination({ page, totalPages, onPageChange }: CadastroPaginationProps) {
  if (totalPages <= 1) return null;
  const pages = buildPages(page, totalPages);

  return (
    <nav className="cad2-pagination" aria-label="Paginação">
      <button
        type="button"
        className="cad2-pagination__btn"
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page <= 1}
        aria-label="Página anterior"
      >
        <ChevronLeft size={14} />
      </button>
      {pages.map((p, i) =>
        p === 'ellipsis' ? (
          <span key={`e-${i}`} className="cad2-pagination__btn" style={{ pointerEvents: 'none', border: 0 }}>
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            className={`cad2-pagination__btn${p === page ? ' is-active' : ''}`}
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        className="cad2-pagination__btn"
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
        aria-label="Próxima página"
      >
        <ChevronRight size={14} />
      </button>
    </nav>
  );
}
