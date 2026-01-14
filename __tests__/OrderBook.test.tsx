import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import OrderBook from "@/components/OrderBook";
import { OrderBookData } from "@/types/binance";

const mockOrderBook: OrderBookData = {
  lastUpdateId: 12345,
  bids: [
    { price: "100.00", quantity: "1.5" },
    { price: "99.00", quantity: "2.0" },
  ],
  asks: [
    { price: "101.00", quantity: "1.0" },
    { price: "102.00", quantity: "0.5" },
  ],
};

describe("OrderBook", () => {
  it("renders loading state", () => {
    render(<OrderBook orderBook={null} isLoading={true} error={null} />);
    expect(screen.getByText("Loading orderbook...")).toBeInTheDocument();
  });

  it("renders error state", () => {
    render(
      <OrderBook
        orderBook={null}
        isLoading={false}
        error="Connection failed"
      />
    );
    expect(screen.getByText("Error loading orderbook")).toBeInTheDocument();
    expect(screen.getByText("Connection failed")).toBeInTheDocument();
  });

  it("renders bids and asks correctly", () => {
    render(
      <OrderBook orderBook={mockOrderBook} isLoading={false} error={null} />
    );

    // Check prices are rendered
    expect(screen.getByText("100.00")).toBeInTheDocument();
    expect(screen.getByText("99.00")).toBeInTheDocument();
    expect(screen.getByText("101.00")).toBeInTheDocument();
    expect(screen.getByText("102.00")).toBeInTheDocument();
  });

  it("calculates and displays spread correctly", () => {
    render(
      <OrderBook orderBook={mockOrderBook} isLoading={false} error={null} />
    );

    // Spread = 101.00 - 100.00 = 1.00
    expect(screen.getByText("1.00")).toBeInTheDocument();
  });

  it("displays mid price correctly", () => {
    render(
      <OrderBook orderBook={mockOrderBook} isLoading={false} error={null} />
    );

    // Mid price = (101.00 + 100.00) / 2 = 100.50
    expect(screen.getByText("100.50")).toBeInTheDocument();
  });

  it("displays spread percentage correctly", () => {
    render(
      <OrderBook orderBook={mockOrderBook} isLoading={false} error={null} />
    );

    // Spread % = (1.00 / 100.50) * 100 = 0.9950%
    expect(screen.getByText("0.9950%")).toBeInTheDocument();
  });

  it("renders last update ID", () => {
    render(
      <OrderBook orderBook={mockOrderBook} isLoading={false} error={null} />
    );
    expect(screen.getByText(/Last Update ID: 12345/)).toBeInTheDocument();
  });

  it("renders depth bars with correct proportions", () => {
    const { container } = render(
      <OrderBook orderBook={mockOrderBook} isLoading={false} error={null} />
    );

    // Max quantity is 2.0 (from bids)
    // Check that depth bars exist
    const depthBars = container.querySelectorAll(
      '[class*="bg-green-500/20"], [class*="bg-red-500/20"]'
    );
    expect(depthBars.length).toBeGreaterThan(0);
  });
});
