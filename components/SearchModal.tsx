'use client';

import React, { useState, useEffect, useRef, useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { searchCoins, getTrendingSearch } from '@/lib/coingecko.actions';
import { formatCurrency } from '@/lib/utils';
import { TrendingDown, TrendingUp, Search, Loader2 } from 'lucide-react';

const SearchModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchCoin[]>([]);
  const [trendingCoins, setTrendingCoins] = useState<TrendingCoin[]>([]);
  const [isPending, startTransition] = useTransition();

  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  // Trigger global hotkey: Ctrl + K or Cmd + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Autofocus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      document.body.style.overflow = 'hidden';
    } else {
      setQuery('');
      setResults([]);
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Fetch default trending coins once opened
  useEffect(() => {
    if (isOpen && trendingCoins.length === 0) {
      const fetchTrending = async () => {
        try {
          const res = await getTrendingSearch();
          setTrendingCoins(res.coins || []);
        } catch (error) {
          console.error('Failed to load trending search:', error);
        }
      };
      fetchTrending();
    }
  }, [isOpen, trendingCoins.length]);

  // Debounced search trigger
  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      startTransition(async () => {
        try {
          const res = await searchCoins(query);
          setResults(res.coins || []);
        } catch (error) {
          console.error('Search API failure:', error);
          setResults([]);
        }
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (coinId: string) => {
    setIsOpen(false);
    router.push(`/coins/${coinId}`);
  };

  return (
    <div id="search-modal">
      <button 
        className="trigger" 
        onClick={() => setIsOpen(true)}
        type="button"
      >
        <Search size={16} className="text-purple-300" />
        <span>Search</span>
        <kbd className="kbd">Ctrl K</kbd>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
          {/* Backdrop Overlay */}
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-md transition-opacity duration-300"
            onClick={() => setIsOpen(false)}
          />

          {/* Dialog Container */}
          <div className="dialog relative z-10 w-full overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-950 shadow-2xl transition-all duration-300 max-w-sm sm:max-w-md md:max-w-2xl">
            {/* Input Bar */}
            <div className="cmd-input flex items-center gap-3 border-b border-zinc-800/80 px-4 py-3 bg-zinc-900/30">
              <Search className="h-4.5 w-4.5 text-purple-400 shrink-0" />
              <input 
                ref={inputRef}
                type="text" 
                placeholder="Search by name or symbol..." 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none border-none py-1 focus:ring-0"
              />
              {isPending && <Loader2 className="h-4 w-4 text-purple-400 animate-spin shrink-0" />}
            </div>

            {/* List Viewport */}
            <div className="list max-h-[360px] overflow-y-auto custom-scrollbar p-2 bg-zinc-950">
              {query.trim() === '' ? (
                <div>
                  <div className="heading px-3 py-1.5 text-[10px] font-mono font-bold text-purple-400 uppercase tracking-wider">
                    Trending Coins
                  </div>
                  <div className="group mt-1.5 space-y-1">
                    {trendingCoins.map((coin) => (
                      <SearchItem 
                        key={coin.item.id} 
                        coin={coin.item} 
                        onSelect={handleSelect} 
                        isActiveName={false} 
                      />
                    ))}
                  </div>
                </div>
              ) : results.length > 0 ? (
                <div>
                  <div className="heading px-3 py-1.5 text-[10px] font-mono font-bold text-purple-400 uppercase tracking-wider">
                    Coins Matching "{query}"
                  </div>
                  <div className="group mt-1.5 space-y-1">
                    {results.map((coin) => (
                      <SearchItem 
                        key={coin.id} 
                        coin={coin} 
                        onSelect={handleSelect} 
                        isActiveName={false} 
                      />
                    ))}
                  </div>
                </div>
              ) : !isPending ? (
                <div className="empty py-12 text-center text-xs font-mono text-zinc-500">
                  No assets found matching "{query}".
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SearchItem = ({ coin, onSelect }: SearchItemProps) => {
  const coinId = coin.id;
  const name = coin.name;
  const symbol = coin.symbol;
  const logo = coin.large || coin.thumb;

  // Safe parsing helper for arbitrary CoinGecko search schema payloads
  let price: number | null = null;
  let change: number | null = null;

  if (coin.data) {
    if (typeof coin.data.price === 'number') {
      price = coin.data.price;
    } else if (typeof coin.data.price === 'string') {
      price = parseFloat(coin.data.price);
    }

    const changeVal = coin.data.price_change_percentage_24h;
    if (typeof changeVal === 'number') {
      change = changeVal;
    } else if (changeVal && typeof changeVal === 'object' && 'usd' in changeVal) {
      change = changeVal.usd;
    }
  }

  const isUp = change !== null && change > 0;

  return (
    <div 
      className="search-item px-3 rounded-lg"
      onClick={() => onSelect(coinId)}
    >
      {/* Coin Info Column (Grid Span 2) */}
      <div className="coin-info">
        {logo && (
          <Image 
            src={logo} 
            alt={name} 
            width={36} 
            height={36} 
            className="rounded-full shrink-0" 
          />
        )}
        <div className="font-mono min-w-0">
          <p className="text-xs font-bold text-white truncate leading-snug">{name}</p>
          <span className="coin-symbol text-[10px] text-zinc-500 font-semibold">{symbol}</span>
        </div>
      </div>

      {/* Price Column */}
      <div className="coin-price text-left font-mono">
        {price !== null ? formatCurrency(price) : '-'}
      </div>

      {/* 24h Change Column */}
      <div className="coin-change justify-end font-mono">
        {change !== null ? (
          <span className={`flex items-center gap-0.5 font-semibold text-xs ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isUp ? '+' : ''}
            {change.toFixed(2)}%
            {isUp ? (
              <TrendingUp width={12} height={12} />
            ) : (
              <TrendingDown width={12} height={12} />
            )}
          </span>
        ) : (
          <span className="text-zinc-600">-</span>
        )}
      </div>
    </div>
  );
};

export default SearchModal;
