'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import SearchModal from './SearchModal';

const Header = () => {
  const pathname = usePathname();

  return (
    <header className="border-b border-zinc-800/40 bg-zinc-950/20 backdrop-blur-md sticky top-0 z-50">
      <div className="main-container inner flex justify-between items-center h-20">
        <Link href="/" className="flex items-center gap-2.5 group">
          {/* Glowing Custom Purple Logo Icon */}
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/30 bg-purple-950/20 transition-all duration-300 group-hover:border-purple-500/50">
            <span className="absolute inset-0 rounded-lg bg-purple-500/10 blur-xs group-hover:bg-purple-500/20 transition-all duration-300"></span>
            <svg
              className="relative h-4.5 w-4.5 text-purple-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="font-mono text-xl font-bold tracking-tight text-white group-hover:text-purple-300 transition-colors duration-300">
            cryptic<span className="text-purple-400">.</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 h-full">
          <Link
            href="/"
            className={cn('nav-link', {
              'is-active': pathname === '/',
              'is-home': true,
            })}
          >
            Home
          </Link>

          <Link
            href="/coins"
            className={cn('nav-link', {
              'is-active': pathname === '/coins',
            })}
          >
            All Coins
          </Link>

          <SearchModal />
        </nav>
      </div>
    </header>
  );
};

export default Header;
