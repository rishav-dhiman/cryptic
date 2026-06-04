import React from 'react';
import { fetcher } from '@/lib/coingecko.actions';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';
import { CoinOverviewFallback } from './fallback';
import CandlestickChart from '@/components/CandlestickChart';

const CoinOverview = async () => {
  try {
    const [coin, coinOHLCData] = await Promise.all([
      fetcher<CoinDetailsData>('/coins/bitcoin', {
        dex_pair_format: 'symbol',
      }),
      fetcher<OHLCData[]>('/coins/bitcoin/ohlc', {
        vs_currency: 'usd',
        days: 1,
        interval: 'hourly',
        precision: 'full',
      }),
    ]);

    return (
      <div id="coin-overview" className="w-full xl:col-span-2 space-y-6">
        {/* Paytech-style Large Wallet/Market Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end font-mono">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Market Value</p>
            <div className="flex items-baseline gap-3 mt-1">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
                {formatCurrency(coin.market_data.current_price.usd)}
              </h1>
              <span
                className={`text-sm font-semibold px-2 py-0.5 rounded ${
                  coin.market_data.price_change_percentage_24h_in_currency.usd > 0
                    ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30'
                    : 'bg-rose-950/30 text-rose-400 border border-rose-900/30'
                }`}
              >
                {coin.market_data.price_change_percentage_24h_in_currency.usd > 0 ? '+' : ''}
                {coin.market_data.price_change_percentage_24h_in_currency.usd.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        {/* Main Chart Card */}
        <div className="bg-dark-500 p-5 rounded-2xl border border-zinc-800/40">
          <CandlestickChart data={coinOHLCData} coinId="bitcoin">
            <div className="flex items-center gap-3 pt-2">
              {coin?.image?.large && (
                <Image
                  src={coin.image.large}
                  alt={coin.name}
                  width={36}
                  height={36}
                  className="rounded-full"
                />
              )}
              <div className="font-mono">
                <p className="text-xs text-zinc-500 uppercase">{coin.symbol}/USD</p>
                <p className="text-sm font-semibold text-white">Performance Index</p>
              </div>
            </div>
          </CandlestickChart>
        </div>

        {/* Bottom 4 Mini Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-dark-500 p-4 rounded-xl border border-zinc-800/30 font-mono">
            <p className="text-[10px] text-zinc-500 uppercase">Market Cap</p>
            <p className="text-sm font-bold text-white mt-1.5 truncate">
              {formatCurrency(coin.market_data.market_cap.usd, 0)}
            </p>
            <p className="text-[10px] text-purple-400 mt-0.5">Rank #{coin.market_cap_rank}</p>
          </div>

          <div className="bg-dark-500 p-4 rounded-xl border border-zinc-800/30 font-mono">
            <p className="text-[10px] text-zinc-500 uppercase">24h High</p>
            <p className="text-sm font-bold text-white mt-1.5 truncate">
              {formatCurrency(coin.market_data.high_24h.usd)}
            </p>
            <p className="text-[10px] text-emerald-400 mt-0.5">Peak Value</p>
          </div>

          <div className="bg-dark-500 p-4 rounded-xl border border-zinc-800/30 font-mono">
            <p className="text-[10px] text-zinc-500 uppercase">24h Low</p>
            <p className="text-sm font-bold text-white mt-1.5 truncate">
              {formatCurrency(coin.market_data.low_24h.usd)}
            </p>
            <p className="text-[10px] text-rose-400 mt-0.5">Floor Value</p>
          </div>

          <div className="bg-dark-500 p-4 rounded-xl border border-zinc-800/30 font-mono">
            <p className="text-[10px] text-zinc-500 uppercase">Volume (24h)</p>
            <p className="text-sm font-bold text-white mt-1.5 truncate">
              {formatCurrency(coin.market_data.total_volume.usd, 0)}
            </p>
            <p className="text-[10px] text-zinc-500 mt-0.5">Global Trade</p>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error fetching coin overview:', error);
    return <CoinOverviewFallback />;
  }
};

export default CoinOverview;
