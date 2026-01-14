import { useState, useEffect, useRef, useCallback } from "react";
import { OrderBookData, DepthUpdateEvent } from "@/types/binance";
import { fetchOrderBook } from "@/lib/binance-api";

const BINANCE_WS_BASE = "wss://stream.binance.com:9443/ws";
const DEPTH_LIMIT = 10;

export function useOrderBookWebSocket(symbol: string) {
  const [orderBook, setOrderBook] = useState<OrderBookData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const lastUpdateIdRef = useRef<number>(0);
  const bufferRef = useRef<DepthUpdateEvent[]>([]);
  const snapshotLoadedRef = useRef(false);

  const updateOrderBook = useCallback(
    (
      currentBook: OrderBookData,
      bidsUpdate: [string, string][],
      asksUpdate: [string, string][]
    ): OrderBookData => {
      const bidsMap = new Map(
        currentBook.bids.map((b) => [b.price, b.quantity])
      );
      const asksMap = new Map(
        currentBook.asks.map((a) => [a.price, a.quantity])
      );

      // Apply bid updates
      for (const [price, quantity] of bidsUpdate) {
        if (parseFloat(quantity) === 0) {
          bidsMap.delete(price);
        } else {
          bidsMap.set(price, quantity);
        }
      }

      // Apply ask updates
      for (const [price, quantity] of asksUpdate) {
        if (parseFloat(quantity) === 0) {
          asksMap.delete(price);
        } else {
          asksMap.set(price, quantity);
        }
      }

      // Sort and limit
      const sortedBids = Array.from(bidsMap.entries())
        .map(([price, quantity]) => ({ price, quantity }))
        .sort((a, b) => parseFloat(b.price) - parseFloat(a.price))
        .slice(0, DEPTH_LIMIT);

      const sortedAsks = Array.from(asksMap.entries())
        .map(([price, quantity]) => ({ price, quantity }))
        .sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
        .slice(0, DEPTH_LIMIT);

      return {
        bids: sortedBids,
        asks: sortedAsks,
        lastUpdateId: currentBook.lastUpdateId,
      };
    },
    []
  );

  useEffect(() => {
    let isMounted = true;
    snapshotLoadedRef.current = false;
    bufferRef.current = [];

    const connect = async () => {
      try {
        // First, get the snapshot
        const snapshot = await fetchOrderBook(symbol, DEPTH_LIMIT);
        if (!isMounted) return;

        lastUpdateIdRef.current = snapshot.lastUpdateId;
        setOrderBook(snapshot);
        snapshotLoadedRef.current = true;

        // Process any buffered events
        const bufferedEvents = bufferRef.current;
        let currentBook = snapshot;

        for (const event of bufferedEvents) {
          // Drop events where u <= lastUpdateId
          if (event.u <= lastUpdateIdRef.current) continue;

          // First processed event should have U <= lastUpdateId + 1 <= u
          if (
            event.U <= lastUpdateIdRef.current + 1 &&
            event.u >= lastUpdateIdRef.current + 1
          ) {
            currentBook = updateOrderBook(currentBook, event.b, event.a);
            lastUpdateIdRef.current = event.u;
          }
        }

        setOrderBook(currentBook);
        bufferRef.current = [];

        // Connect WebSocket
        const wsUrl = `${BINANCE_WS_BASE}/${symbol.toLowerCase()}@depth@100ms`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (isMounted) {
            setIsConnected(true);
            setError(null);
          }
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;

          const data: DepthUpdateEvent = JSON.parse(event.data);

          if (!snapshotLoadedRef.current) {
            bufferRef.current.push(data);
            return;
          }

          // Drop if u <= lastUpdateId
          if (data.u <= lastUpdateIdRef.current) return;

          setOrderBook((prev) => {
            if (!prev) return prev;
            const updated = updateOrderBook(prev, data.b, data.a);
            updated.lastUpdateId = data.u;
            lastUpdateIdRef.current = data.u;
            return updated;
          });
        };

        ws.onerror = () => {
          if (isMounted) {
            setError("WebSocket connection error");
            setIsConnected(false);
          }
        };

        ws.onclose = () => {
          if (isMounted) {
            setIsConnected(false);
          }
        };
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to connect"
          );
        }
      }
    };

    connect();

    return () => {
      isMounted = false;
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [symbol, updateOrderBook]);

  return { orderBook, isConnected, error };
}
