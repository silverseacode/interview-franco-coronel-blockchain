import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useOrderBook } from "@/hooks/useOrderBook";

vi.mock("@/lib/binance-api", () => ({
  fetchOrderBook: vi.fn(),
}));

import { fetchOrderBook } from "@/lib/binance-api";

const mockOrderBook = {
  lastUpdateId: 12345,
  bids: [{ price: "100.00", quantity: "1.5" }],
  asks: [{ price: "101.00", quantity: "1.0" }],
};

describe("useOrderBook", () => {
  beforeEach(() => {
    vi.mocked(fetchOrderBook).mockResolvedValue(mockOrderBook);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns loading state initially", () => {
    const { result } = renderHook(() => useOrderBook("BTCUSDT"));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.orderBook).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("fetches and sets orderBook data", async () => {
    const { result } = renderHook(() => useOrderBook("BTCUSDT"));

    await waitFor(
      () => {
        expect(result.current.orderBook).toEqual(mockOrderBook);
      },
      { timeout: 3000 }
    );

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("handles fetch errors", async () => {
    vi.mocked(fetchOrderBook).mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useOrderBook("BTCUSDT"));

    await waitFor(
      () => {
        expect(result.current.error).toBe("Network error");
      },
      { timeout: 3000 }
    );

    expect(result.current.isLoading).toBe(false);
  });

  it("calls fetchOrderBook with correct parameters", async () => {
    renderHook(() => useOrderBook("ETHUSDT"));

    await waitFor(
      () => {
        expect(fetchOrderBook).toHaveBeenCalledWith("ETHUSDT", 10);
      },
      { timeout: 3000 }
    );
  });

  it("refetches when symbol changes", async () => {
    const { rerender } = renderHook(({ symbol }) => useOrderBook(symbol), {
      initialProps: { symbol: "BTCUSDT" },
    });

    await waitFor(
      () => {
        expect(fetchOrderBook).toHaveBeenCalledWith("BTCUSDT", 10);
      },
      { timeout: 3000 }
    );

    rerender({ symbol: "ETHUSDT" });

    await waitFor(
      () => {
        expect(fetchOrderBook).toHaveBeenCalledWith("ETHUSDT", 10);
      },
      { timeout: 3000 }
    );
  });
});
