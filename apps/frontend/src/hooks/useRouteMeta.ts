'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { HELP_VIDEOS, NAV_ITEMS, ROUTE_TITLES } from '@/lib/nav/routes';

export interface Crumb {
  href: string;
  label: string;
}

export interface RouteMeta {
  title: string;
  crumbs: Crumb[];
  helpVideo?: { title: string; url: string; videoId: string };
  activeNavId?: string;
}

function titleFor(path: string): string {
  if (ROUTE_TITLES[path]) return ROUTE_TITLES[path];
  const match = Object.keys(ROUTE_TITLES)
    .filter((k) => path.startsWith(k) && k !== '/')
    .sort((a, b) => b.length - a.length)[0];
  if (match) return ROUTE_TITLES[match];
  return 'AUTON Health';
}

function helpVideoFor(path: string) {
  const navItem = NAV_ITEMS.find((item) => item.href === path || path.startsWith(item.href + '/'));
  const key = navItem?.helpVideoId ?? 'welcome';
  return HELP_VIDEOS[key] ?? HELP_VIDEOS.welcome;
}

export function useRouteMeta(): RouteMeta {
  const pathname = usePathname() ?? '/';
  return useMemo(() => {
    const segments = pathname.split('/').filter(Boolean);
    const crumbs: Crumb[] = [];
    let acc = '';
    for (const seg of segments) {
      acc += `/${seg}`;
      crumbs.push({ href: acc, label: titleFor(acc) });
    }
    const title = crumbs[crumbs.length - 1]?.label ?? 'AUTON Health';
    const navItem = NAV_ITEMS.find(
      (item) => item.href === pathname || pathname.startsWith(item.href + '/'),
    );
    return {
      title,
      crumbs,
      helpVideo: helpVideoFor(pathname),
      activeNavId: navItem?.id,
    };
  }, [pathname]);
}
