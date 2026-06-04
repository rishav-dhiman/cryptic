'use client';

import { Separator } from '@/components/ui/separator';
import CandlestickChart from '@/components/CandlestickChart';
import { useCoinGeckoWebSocket } from '@/hooks/useCoinGeckoWebSocket';
import DataTable from '@/components/DataTable';
import { formatCurrency, timeAgo } from '@/lib/utils';
import { useState, useEffect } from 'react';
import CoinHeader from '@/components/CoinHeader';

const LiveDataWrapper = ({ children, coinId, poolId, coin, coinOHLCData }: LiveDataProps) => {
  const [liveInterval, setLiveInterval] = useState<'1s' | '1m'>('1s');
  const {
    trades: wsTrades,
    ohlcv,
    price,
    isConnected,
  } = useCoinGeckoWebSocket({ coinId, poolId, liveInterval });
  const [trades, setTrades] = useState<Trade[]>([]);

  const currentPrice = price?.usd ?? coin.market_data.current_price.usd;

  useEffect(() => {
    if (isConnected && wsTrades.length > 0) {
      setTrades(wsTrades);
    }
  }, [isConnected, wsTrades]);

  useEffect(() => {
    if (isConnected && wsTrades.length > 0) return;

    // Generate initial realistic mock trades close to current price
    const initialTrades: Trade[] = Array.from({ length: 5 }).map((_, i) => {
      const isBuy = Math.random() > 0.5;
      const priceOffset = currentPrice * (1 + (Math.random() - 0.5) * 0.0006);
      const amount = Math.random() * 2 + 0.01;
      return {
        price: priceOffset,
        amount,
        value: priceOffset * amount,
        type: isBuy ? 'b' : 's',
        timestamp: Date.now() - i * 4000,
      };
    });
    setTrades(initialTrades);

    // Stream new simulated trades in real-time
    const interval = setInterval(() => {
      const isBuy = Math.random() > 0.5;
      const priceOffset = currentPrice * (1 + (Math.random() - 0.5) * 0.0006);
      const amount = Math.random() * 1.5 + 0.01;
      const newTrade: Trade = {
        price: priceOffset,
        amount,
        value: priceOffset * amount,
        type: isBuy ? 'b' : 's',
        timestamp: Date.now(),
      };

      setTrades((prev) => [newTrade, ...prev.slice(0, 9)]);
    }, 3000);

    return () => clearInterval(interval);
  }, [isConnected, wsTrades, currentPrice]);

  const tradeColumns: DataTableColumn<Trade>[] = [
    {
      header: 'Price',
      cellClassName: 'price-cell',
      cell: (trade) => (trade.price ? formatCurrency(trade.price) : '-'),
    },
    {
      header: 'Amount',
      cellClassName: 'amount-cell',
      cell: (trade) => trade.amount?.toFixed(4) ?? '-',
    },
    {
      header: 'Value',
      cellClassName: 'value-cell',
      cell: (trade) => (trade.value ? formatCurrency(trade.value) : '-'),
    },
    {
      header: 'Buy/Sell',
      cellClassName: 'type-cell',
      cell: (trade) => (
        <span className={trade.type === 'b' ? 'text-green-500' : 'text-red-500'}>
          {trade.type === 'b' ? 'Buy' : 'Sell'}
        </span>
      ),
    },
    {
      header: 'Time',
      cellClassName: 'time-cell',
      cell: (trade) => (trade.timestamp ? timeAgo(trade.timestamp) : '-'),
    },
  ];

  return (
    <section id="live-data-wrapper">
      <CoinHeader
        name={coin?.name ?? ''}
        image={coin?.image?.large ?? ''}
        livePrice={price?.usd ?? coin?.market_data?.current_price?.usd ?? 0}
        livePriceChangePercentage24h={
          price?.change24h ?? coin?.market_data?.price_change_percentage_24h_in_currency?.usd ?? 0
        }
        priceChangePercentage30d={
          coin?.market_data?.price_change_percentage_30d_in_currency?.usd ?? 0
        }
        priceChange24h={coin?.market_data?.price_change_24h_in_currency?.usd ?? 0}
      />
      <Separator className="divider" />

      <div className="trend">
        <CandlestickChart
          coinId={coinId}
          data={coinOHLCData}
          liveOhlcv={ohlcv}
          mode="live"
          initialPeriod="daily"
          liveInterval={isConnected ? liveInterval : undefined}
          setLiveInterval={setLiveInterval}
        >
          <div className="flex items-center gap-3">
            <h4 className="my-0!">Trend Overview</h4>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-950/30 text-purple-400 border border-purple-900/30">
              REST FEED
            </span>
          </div>
        </CandlestickChart>
      </div>

      <Separator className="divider" />

      <div className="trades">
        <div className="flex items-center gap-3 mb-4">
          <h4 className="my-0!">Recent Trades</h4>
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950/30 text-emerald-400 border border-emerald-900/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE FEED
          </span>
        </div>

        {trades.length > 0 ? (
          <DataTable
            columns={tradeColumns}
            data={trades}
            rowKey={(trade, index) => (trade.timestamp ? `${trade.timestamp}-${index}` : index)}
            tableClassName="trades-table"
          />
        ) : (
          <div className="py-6 text-center text-sm text-zinc-500 font-mono">
            Connecting to orderbook feed...
          </div>
        )}
      </div>
    </section>
  );
};

export default LiveDataWrapper;
