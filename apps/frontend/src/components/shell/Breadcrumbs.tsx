'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Crumb } from '@/hooks/useRouteMeta';

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  if (!crumbs.length) return null;

  const display = crumbs.length > 3 ? [crumbs[0], null, ...crumbs.slice(-2)] : crumbs;

  return (
    <nav aria-label="breadcrumbs" className="h2-crumbs">
      <ol>
        {display.map((c, i) => {
          if (c === null) {
            return (
              <li key={`ellipsis-${i}`} className="h2-crumbs__ellipsis" aria-hidden>
                …
              </li>
            );
          }
          const isLast = i === display.length - 1;
          return (
            <li key={c.href} className={`h2-crumbs__item ${isLast ? 'is-current' : ''}`}>
              {isLast ? (
                <span aria-current="page">{c.label}</span>
              ) : (
                <Link href={c.href}>{c.label}</Link>
              )}
              {!isLast && <ChevronRight size={14} aria-hidden className="h2-crumbs__sep" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
