import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchOrderBook, fetchAvailableSymbols } from "@/lib/binance-api";

describe("binance-api", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("fetchOrderBook", () => {
    it("transforms API response correctly", async () => {
      const mockResponse = {
        lastUpdateId: 12345,
        bids: [
          ["100.00", "1.5"],
          ["99.00", "2.0"],
        ],
        asks: [
          ["101.00", "1.0"],
          ["102.00", "0.5"],
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await fetchOrderBook("BTCUSDT", 10);

      expect(result).toEqual({
        lastUpdateId: 12345,
        bids: [
          { price: "100.00", quantity: "1.5" },
          { price: "99.00", quantity: "2.0" },
        ],
        asks: [
          { price: "101.00", quantity: "1.0" },
          { price: "102.00", quantity: "0.5" },
        ],
      });
    });

    it("throws error when response is not ok", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        statusText: "Bad Request",
      });

      await expect(fetchOrderBook("INVALID", 10)).rejects.toThrow(
        "Failed to fetch orderbook: Bad Request"
      );
    });

    it("calls API with correct URL and options", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({ lastUpdateId: 1, bids: [], asks: [] }),
      });

      await fetchOrderBook("ETHUSDT", 5);

      expect(fetch).toHaveBeenCalledWith(
        "https://api.binance.com/api/v3/depth?symbol=ETHUSDT&limit=5",
        { cache: "no-store" }
      );
    });
  });

  describe("fetchAvailableSymbols", () => {
    it("returns filtered popular USDT pairs", async () => {
      const mockResponse = {
        symbols: [
          { symbol: "BTCUSDT", status: "TRADING", quoteAsset: "USDT" },
          { symbol: "ETHUSDT", status: "TRADING", quoteAsset: "USDT" },
          { symbol: "SOLUSDT", status: "TRADING", quoteAsset: "USDT" },
          { symbol: "BTCEUR", status: "TRADING", quoteAsset: "EUR" },
          { symbol: "XRPUSDT", status: "BREAK", quoteAsset: "USDT" },
        ],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const result = await fetchAvailableSymbols();

      expect(result).toContain("BTCUSDT");
      expect(result).toContain("ETHUSDT");
      expect(result).toContain("SOLUSDT");
      expect(result).not.toContain("BTCEUR");
    });

    it("throws error when API fails", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        statusText: "Server Error",
      });

      await expect(fetchAvailableSymbols()).rejects.toThrow(
        "Failed to fetch exchange info: Server Error"
      );
    });
  });
});
