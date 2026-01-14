import { OrderBookData } from "@/types/binance";

interface OrderBookProps {
  orderBook: OrderBookData | null;
  isLoading: boolean;
  error: string | null;
}

interface OrderRowProps {
  price: string;
  quantity: string;
  type: "bid" | "ask";
  maxQuantity: number;
}

function OrderRow({ price, quantity, type, maxQuantity }: OrderRowProps) {
  const priceColor = type === "bid" ? "text-green-400" : "text-red-400";
  const barColor = type === "bid" ? "bg-green-500/20" : "bg-red-500/20";
  const depthPercentage = maxQuantity > 0 ? (parseFloat(quantity) / maxQuantity) * 100 : 0;

  return (
    <div className="relative py-1.5 px-3 hover:bg-gray-800/50 transition-colors">
      {/* Depth bar */}
      <div
        className={`absolute inset-y-0 right-0 ${barColor} transition-all duration-200`}
        style={{ width: `${depthPercentage}%` }}
      />
      {/* Content */}
      <div className="relative grid grid-cols-2 gap-4">
        <div className={`font-mono text-sm ${priceColor}`}>
          {parseFloat(price).toFixed(2)}
        </div>
        <div className="font-mono text-sm text-gray-300 text-right">
          {parseFloat(quantity).toFixed(6)}
        </div>
      </div>
    </div>
  );
}

export default function OrderBook({ orderBook, isLoading, error }: OrderBookProps) {
  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500 rounded-lg p-6 text-center">
        <p className="text-red-400 font-medium">Error loading orderbook</p>
        <p className="text-sm text-red-300 mt-2">{error}</p>
      </div>
    );
  }

  if (isLoading || !orderBook) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 text-center">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-700 rounded w-3/4 mx-auto mb-4"></div>
          <div className="h-4 bg-gray-700 rounded w-1/2 mx-auto"></div>
        </div>
        <p className="text-gray-400 mt-4">Loading orderbook...</p>
      </div>
    );
  }

  // Calculate max quantity for depth visualization
  const allQuantities = [
    ...orderBook.bids.map((b) => parseFloat(b.quantity)),
    ...orderBook.asks.map((a) => parseFloat(a.quantity)),
  ];
  const maxQuantity = Math.max(...allQuantities);

  // Calculate spread metrics
  const bestBid = parseFloat(orderBook.bids[0]?.price || "0");
  const bestAsk = parseFloat(orderBook.asks[0]?.price || "0");
  const spread = bestAsk - bestBid;
  const midPrice = (bestAsk + bestBid) / 2;
  const spreadPercent = midPrice > 0 ? (spread / midPrice) * 100 : 0;

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
      {/* Header */}
      <div className="bg-gray-900 px-3 py-3 border-b border-gray-700">
        <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-gray-400 uppercase">
          <div>Price (USDT)</div>
          <div className="text-right">Quantity</div>
        </div>
      </div>

      {/* Asks (Sell Orders) - Displayed in reverse order */}
      <div className="border-b border-gray-700">
        <div className="py-2">
          {[...orderBook.asks].reverse().map((ask, index) => (
            <OrderRow
              key={`ask-${index}`}
              price={ask.price}
              quantity={ask.quantity}
              type="ask"
              maxQuantity={maxQuantity}
            />
          ))}
        </div>
      </div>

      {/* Spread Indicator */}
      {orderBook.bids.length > 0 && orderBook.asks.length > 0 && (
        <div className="bg-gray-900 py-3 px-3 border-b border-gray-700">
          <div className="flex justify-center items-center gap-6">
            <div className="text-center">
              <div className="text-xs text-gray-400 mb-1">Spread</div>
              <div className="text-sm font-mono text-yellow-400">
                {spread.toFixed(2)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-gray-400 mb-1">Spread %</div>
              <div className="text-sm font-mono text-yellow-400">
                {spreadPercent.toFixed(4)}%
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-gray-400 mb-1">Mid Price</div>
              <div className="text-sm font-mono text-blue-400">
                {midPrice.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bids (Buy Orders) */}
      <div className="py-2">
        {orderBook.bids.map((bid, index) => (
          <OrderRow
            key={`bid-${index}`}
            price={bid.price}
            quantity={bid.quantity}
            type="bid"
            maxQuantity={maxQuantity}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="bg-gray-900 px-3 py-2 border-t border-gray-700">
        <div className="text-xs text-gray-500">
          Last Update ID: {orderBook.lastUpdateId}
        </div>
      </div>
    </div>
  );
}
