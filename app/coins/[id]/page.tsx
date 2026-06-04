import React from 'react';
import { fetcher, getPools } from '@/lib/coingecko.actions';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import LiveDataWrapper from '@/components/LiveDataWrapper';
import Converter from '@/components/Converter';

const Page = async ({ params }: NextPageProps) => {
  const { id } = await params;

  let coinData: CoinDetailsData;
  let coinOHLCData: OHLCData[] = [];

  try {
    const [fetchedCoin, fetchedChart] = await Promise.all([
      fetcher<CoinDetailsData>(`/coins/${id}`, {
        dex_pair_format: 'contract_address',
      }),
      fetcher<OHLCData[]>(`/coins/${id}/ohlc`, {
        vs_currency: 'usd',
        days: 1,
        interval: 'hourly',
        precision: 'full',
      }).catch((error) => {
        console.warn(`Failed to fetch OHLC data for ${id}, falling back to empty chart:`, error);
        return [];
      }),
    ]);

    coinData = fetchedCoin;
    coinOHLCData = fetchedChart || [];
  } catch (error) {
    console.error(`Failed to fetch coin data for ${id}:`, error);
    throw error;
  }

  const platform =
    coinData?.asset_platform_id && coinData?.detail_platforms
      ? coinData.detail_platforms[coinData.asset_platform_id]
      : null;
  const network = platform?.geckoterminal_url?.split('/')?.[3] || null;
  const contractAddress = platform?.contract_address || null;

  const pool = await getPools(id, network, contractAddress);

  const coinDetails = [
    {
      label: 'Market Cap',
      value: formatCurrency(coinData?.market_data?.market_cap?.usd ?? 0),
    },
    {
      label: 'Market Cap Rank',
      value:
        coinData?.market_cap_rank !== undefined && coinData?.market_cap_rank !== null
          ? `# ${coinData.market_cap_rank}`
          : '-',
    },
    {
      label: 'Total Volume',
      value: formatCurrency(coinData?.market_data?.total_volume?.usd ?? 0),
    },
    {
      label: 'Website',
      value: '-',
      link: coinData?.links?.homepage?.[0] || null,
      linkText: 'Homepage',
    },
    {
      label: 'Explorer',
      value: '-',
      link: coinData?.links?.blockchain_site?.[0] || null,
      linkText: 'Explorer',
    },
    {
      label: 'Community',
      value: '-',
      link: coinData?.links?.subreddit_url || null,
      linkText: 'Community',
    },
  ];

  return (
    <main id="coin-details-page">
      <section className="primary">
        <LiveDataWrapper coinId={id} poolId={pool.id} coin={coinData} coinOHLCData={coinOHLCData}>
          <h4>Exchange Listings</h4>
        </LiveDataWrapper>
      </section>

      <section className="secondary">
        <Converter
          symbol={coinData?.symbol ?? ''}
          icon={coinData?.image?.small ?? ''}
          priceList={coinData?.market_data?.current_price ?? {}}
        />

        <div className="details">
          <h4>Coin Details</h4>

          <ul className="details-grid">
            {coinDetails.map(({ label, value, link, linkText }, index) => (
              <li key={index}>
                <p className={label}>{label}</p>

                {link ? (
                  <div className="link">
                    <Link href={link} target="_blank">
                      {linkText || label}
                    </Link>
                    <ArrowUpRight size={16} />
                  </div>
                ) : (
                  <p className="text-base font-medium">{value}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
};
export default Page;
