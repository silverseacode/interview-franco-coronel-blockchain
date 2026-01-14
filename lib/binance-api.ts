import { OrderBookResponse, ExchangeInfoResponse, OrderBookData } from "@/types/binance";

const BINANCE_API_BASE = "https://api.binance.com/api/v3";

export async function fetchOrderBook(symbol: string, limit: number = 10): Promise<OrderBookData> {
  const response = await fetch(
    `${BINANCE_API_BASE}/depth?symbol=${symbol}&limit=${limit}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch orderbook: ${response.statusText}`);
  }

  const data: OrderBookResponse = await response.json();

  return {
    bids: data.bids.map(([price, quantity]) => ({ price, quantity })),
    asks: data.asks.map(([price, quantity]) => ({ price, quantity })),
    lastUpdateId: data.lastUpdateId,
  };
}

export async function fetchAvailableSymbols(): Promise<string[]> {
  const response = await fetch(`${BINANCE_API_BASE}/exchangeInfo`);

  if (!response.ok) {
    throw new Error(`Failed to fetch exchange info: ${response.statusText}`);
  }

  const data: ExchangeInfoResponse = await response.json();

  // Filter for USDT pairs that are currently trading
  const usdtPairs = data.symbols
    .filter((symbol) => symbol.quoteAsset === "USDT" && symbol.status === "TRADING")
    .map((symbol) => symbol.symbol);

  // Return a curated list of popular trading pairs
  const popularPairs = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT", "ADAUSDT", "DOGEUSDT"];

  return popularPairs.filter(pair => usdtPairs.includes(pair));
}
