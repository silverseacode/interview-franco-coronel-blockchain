import { useState, useEffect, useCallback, useRef } from "react";
import { fetchOrderBook } from "@/lib/binance-api";
import { OrderBookData } from "@/types/binance";

const POLL_INTERVAL = 1500; // 1.5 seconds

export function useOrderBook(symbol: string) {
  const [orderBook, setOrderBook] = useState<OrderBookData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  const loadOrderBook = useCallback(async () => {
    try {
      const data = await fetchOrderBook(symbol, 10);

      if (isMountedRef.current) {
        setOrderBook(data);
        setError(null);
        setIsLoading(false);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(err instanceof Error ? err.message : "An unknown error occurred");
        setIsLoading(false);
      }
    }
  }, [symbol]);

  useEffect(() => {
    isMountedRef.current = true;
    setIsLoading(true);
    setError(null);

    // Initial load
    loadOrderBook();

    // Set up polling
    intervalRef.current = setInterval(loadOrderBook, POLL_INTERVAL);

    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [loadOrderBook]);

  return { orderBook, isLoading, error };
}
