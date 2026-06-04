import { fetcher } from '@/lib/coingecko.actions';
import Link from 'next/link';
import Image from 'next/image';
import { cn, formatCurrency, formatPercentage } from '@/lib/utils';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { TrendingCoinsFallback } from './fallback';

const TrendingCoins = async () => {
  let trendingCoins;

  try {
    trendingCoins = await fetcher<{ coins: TrendingCoin[] }>('/search/trending', undefined, 300);
  } catch (error) {
    console.error('Error fetching trending coins:', error);
    return <TrendingCoinsFallback />;
  }

  const coinsList = trendingCoins.coins.slice(0, 5) || [];

  return (
    <div className="w-full xl:col-span-1 space-y-6">
      {/* Paytech-style Portfolio Risk Score Card */}
      <div className="bg-dark-500 p-5 rounded-2xl border border-zinc-800/40 font-mono">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
            Market Risk Index
          </span>
          <span className="text-xs text-purple-400 font-bold">Low Risk</span>
        </div>

        {/* Horizontal indicator bar */}
        <div className="h-2 w-full bg-zinc-900/60 rounded-full overflow-hidden border border-zinc-800/40">
          <div
            className="h-full bg-purple-400 rounded-full shadow-[0_0_10px_rgba(192,132,252,0.4)]"
            style={{ width: '32%' }}
          ></div>
        </div>

        <div className="flex justify-between text-[9px] text-zinc-600 mt-1">
          <span>STABLE</span>
          <span>VOLATILE</span>
        </div>
      </div>

      {/* Paytech-style Transactions (Trending Tokens) Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1 font-mono">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">Trending Tokens</span>
          <Link
            href="/coins"
            className="text-xs text-purple-400 hover:text-white transition-all font-bold"
          >
            View All
          </Link>
        </div>

        <div className="space-y-3">
          {coinsList.map((coin, index) => {
            const item = coin.item;
            const isUp = item.data.price_change_percentage_24h.usd > 0;
            const isHighlighted = index === 2; // Accent highlight like Paytech matic card

            // Render miniature mock inline SVG sparkline graph
            const sparklineColor = isHighlighted
              ? 'rgba(8, 8, 10, 0.4)'
              : 'rgba(192, 132, 252, 0.4)';
            const sparklineStroke = isHighlighted ? '#08080a' : isUp ? '#34d399' : '#f87171';

            return (
              <Link
                key={item.id}
                href={`/coins/${item.id}`}
                className={cn(
                  'flex items-center justify-between p-4 rounded-xl border font-mono transition-all duration-300',
                  isHighlighted
                    ? 'bg-purple-400 border-purple-300 text-black shadow-lg shadow-purple-500/10 hover:scale-[1.01]'
                    : 'bg-dark-500 border-zinc-800/30 hover:border-zinc-800 text-white hover:bg-dark-400/50',
                )}
              >
                {/* Left side: Icon and Name */}
                <div className="flex items-center gap-3 min-w-0">
                  {item?.large && (
                    <Image
                      src={item.large}
                      alt={item.name}
                      width={36}
                      height={36}
                      className="rounded-full shrink-0"
                    />
                  )}
                  <div className="truncate">
                    <p
                      className={cn(
                        'text-xs uppercase',
                        isHighlighted ? 'text-black/60' : 'text-zinc-500',
                      )}
                    >
                      {isHighlighted ? 'MARKET TREND' : item.symbol}
                    </p>
                    <p className="text-sm font-bold truncate leading-snug">{item.name}</p>
                  </div>
                </div>

                {/* Center: Sparkline */}
                <div className="hidden sm:block shrink-0 px-2">
                  <svg className="w-16 h-8" viewBox="0 0 100 30" fill="none">
                    <path
                      d={
                        index % 2 === 0
                          ? 'M0,20 Q20,5 40,25 T80,10 T100,15'
                          : 'M0,10 Q25,28 50,5 T75,22 T100,12'
                      }
                      stroke={sparklineStroke}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* Right side: Price and Change */}
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold">{formatCurrency(item.data.price)}</p>
                  <p
                    className={cn(
                      'text-xs font-semibold flex items-center justify-end gap-0.5 mt-0.5',
                      isHighlighted ? 'text-black/80' : isUp ? 'text-emerald-400' : 'text-rose-400',
                    )}
                  >
                    {isUp ? '+' : ''}
                    {item.data.price_change_percentage_24h.usd.toFixed(2)}%
                    {isUp ? (
                      <TrendingUp width={12} height={12} />
                    ) : (
                      <TrendingDown width={12} height={12} />
                    )}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TrendingCoins;
