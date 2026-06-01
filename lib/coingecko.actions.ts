'use server';

import qs from 'query-string';

const BASE_URL = process.env.COINGECKO_BASE_URL || 'https://api.coingecko.com/api/v3';
const API_KEY = process.env.COINGECKO_API_KEY?.trim();

// Memory Cache with TTL (Time-To-Live)
interface CacheEntry<T> {
  data: T;
  expiry: number;
}

const memoryCache = new Map<string, CacheEntry<any>>();

function getCachedData<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCachedData<T>(key: string, data: T, ttlSeconds: number): void {
  memoryCache.set(key, {
    data,
    expiry: Date.now() + ttlSeconds * 1000,
  });
}

export async function fetcher<T>(
  endpoint: string,
  params?: QueryParams,
  revalidate = 60,
): Promise<T> {
  if (!BASE_URL) {
    throw new Error('CoinGecko Base URL is missing. Please configure COINGECKO_BASE_URL.');
  }

  if (!API_KEY) {
    throw new Error(
      'CoinGecko API key is missing. Please add COINGECKO_API_KEY to your .env file. You can register for a free Demo API Key at: https://www.coingecko.com/en/api'
    );
  }

  const isPro = BASE_URL.includes('pro-api.coingecko.com');
  const apiKeyHeader = isPro ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key';

  const cleanParams = params ? { ...params } : undefined;
  if (!isPro && cleanParams) {
    if ('interval' in cleanParams) {
      delete cleanParams.interval;
    }
    if (cleanParams.days === 'max') {
      cleanParams.days = 365;
    }
  }

  const url = qs.stringifyUrl(
    {
      url: `${BASE_URL}/${endpoint}`,
      query: cleanParams,
    },
    { skipEmptyString: true, skipNull: true },
  );

  // Check memory cache before hitting network
  const cached = getCachedData<T>(url);
  if (cached !== null) {
    return cached;
  }

  const response = await fetch(url, {
    headers: {
      [apiKeyHeader]: API_KEY,
      'Content-Type': 'application/json',
    } as Record<string, string>,
    next: { revalidate },
  });

  if (!response.ok) {
    const errorBody: any = await response.json().catch(() => ({}));

    const errorMessage =
      errorBody?.error ||
      errorBody?.status?.error_message ||
      (typeof errorBody === 'object' ? JSON.stringify(errorBody) : null) ||
      response.statusText;

    throw new Error(`API Error: ${response.status}: ${errorMessage}`);
  }

  const data = await response.json();
  
  // Cache the result for subsequent calls
  setCachedData(url, data, revalidate);

  return data;
}

export async function getPools(
  id: string,
  network?: string | null,
  contractAddress?: string | null,
): Promise<PoolData> {
  const fallback: PoolData = {
    id: '',
    address: '',
    name: '',
    network: '',
  };

  if (network && contractAddress) {
    try {
      const poolData = await fetcher<{ data: PoolData[] }>(
        `/onchain/networks/${network}/tokens/${contractAddress}/pools`,
      );

      return poolData.data?.[0] ?? fallback;
    } catch (error) {
      console.log(error);
      return fallback;
    }
  }

  try {
    const poolData = await fetcher<{ data: PoolData[] }>('/onchain/search/pools', { query: id });

    return poolData.data?.[0] ?? fallback;
  } catch {
    return fallback;
  }
}

export async function searchCoins(query: string): Promise<{ coins: SearchCoin[] }> {
  try {
    return await fetcher<{ coins: SearchCoin[] }>('/search', { query });
  } catch (error) {
    console.error('Failed to search coins:', error);
    return { coins: [] };
  }
}

export async function getTrendingSearch(): Promise<{ coins: TrendingCoin[] }> {
  try {
    return await fetcher<{ coins: TrendingCoin[] }>('/search/trending', undefined, 300);
  } catch (error) {
    console.error('Failed to fetch trending search coins:', error);
    return { coins: [] };
  }
}
