"use client";

import { useState, useEffect } from "react";
import AssetSelector from "@/components/AssetSelector";
import OrderBook from "@/components/OrderBook";
import { useOrderBookWebSocket } from "@/hooks/useOrderBookWebSocket";
import { fetchAvailableSymbols } from "@/lib/binance-api";

export default function Home() {
  const [symbols, setSymbols] = useState<string[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState<string>("BTCUSDT");
  const [loadingSymbols, setLoadingSymbols] = useState(true);

  const { orderBook, isConnected, error } = useOrderBookWebSocket(selectedSymbol);
  const isLoading = !orderBook && !error;

  useEffect(() => {
    async function loadSymbols() {
      try {
        const availableSymbols = await fetchAvailableSymbols();
        setSymbols(availableSymbols);

        // Set default symbol if available
        if (availableSymbols.length > 0) {
          setSelectedSymbol(availableSymbols[0]);
        }
      } catch (err) {
        console.error("Failed to load symbols:", err);
        // Fallback to default symbols if API call fails
        setSymbols(["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT"]);
      } finally {
        setLoadingSymbols(false);
      }
    }

    loadSymbols();
  }, []);

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Binance Orderbook Viewer</h1>
        <p className="text-gray-400">Real-time orderbook data from Binance</p>
      </div>

      {/* Asset Selector */}
      {loadingSymbols ? (
        <div className="mb-6">
          <div className="animate-pulse">
            <div className="h-10 bg-gray-800 rounded w-64"></div>
          </div>
        </div>
      ) : (
        <AssetSelector
          symbols={symbols}
          selectedSymbol={selectedSymbol}
          onSymbolChange={setSelectedSymbol}
        />
      )}

      {/* Legend */}
      <div className="mb-4 flex gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-400 rounded"></div>
          <span className="text-gray-400">Bids (Buy Orders)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-400 rounded"></div>
          <span className="text-gray-400">Asks (Sell Orders)</span>
        </div>
      </div>

      {/* OrderBook */}
      <OrderBook orderBook={orderBook} isLoading={isLoading} error={error} />

      {/* Footer */}
      <div className="mt-6 text-center text-sm">
        <div className="flex items-center justify-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-green-500" : "bg-red-500"
            }`}
          />
          <span className="text-gray-500">
            {isConnected ? "WebSocket Connected" : "WebSocket Disconnected"}
          </span>
        </div>
      </div>
    </main>
  );
}
