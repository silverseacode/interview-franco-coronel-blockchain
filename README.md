# Binance Orderbook Viewer

Real-time cryptocurrency orderbook viewer using Binance WebSocket API.

## Features

- **Real-time WebSocket Updates**: Live orderbook data via Binance WebSocket stream (100ms updates)
- **Spread Indicator**: Shows absolute spread, spread percentage, and mid price
- **Depth Visualization**: Horizontal bars showing relative volume at each price level
- **Multiple Trading Pairs**: Support for popular USDT pairs (BTC, ETH, SOL, BNB, XRP, ADA, DOGE)
- **Connection Status**: Visual indicator showing WebSocket connection state

## Quick Start

### Using Docker

```bash
docker build -t orderbook-challenge .
docker run -p 3000:3000 orderbook-challenge
```

Then open http://localhost:3000

### Local Development

```bash
npm install
npm run dev
```

### Running Tests

```bash
npm test        # Watch mode
npm run test:run  # Single run
```

## Design Decisions & Trade-offs

### 1. WebSocket over Polling

**Decision**: Replaced HTTP polling (1.5s interval) with WebSocket connection.

**Trade-off**: WebSocket provides real-time updates (~100ms) but adds complexity for connection management, reconnection logic, and state synchronization. The initial snapshot must be fetched via REST API before applying WebSocket updates.

### 2. Depth Visualization with Relative Bars

**Decision**: Volume bars are proportional to the maximum quantity across all visible levels (both bids and asks).

**Trade-off**: This gives a clear visual comparison within the current view, but large orders can compress smaller ones visually. An alternative would be using logarithmic scale or separate max values for bids/asks.

### 3. Client-Side Data Fetching

**Decision**: All data fetching happens on the client side directly to Binance API.

**Trade-off**: Simpler architecture without a backend proxy, but exposes the application to CORS issues and rate limits. A backend proxy would provide caching, rate limit management, and API key protection.

### 4. Limited Order Book Depth

**Decision**: Display only 10 levels per side.

**Trade-off**: Keeps the UI clean and reduces data processing, but traders may want to see deeper liquidity. This is easily configurable via `DEPTH_LIMIT` constant.

### 5. Vitest for Testing

**Decision**: Chose Vitest over Jest for testing.

**Trade-off**: Vitest offers faster execution and native ESM support, better suited for Vite-based or modern projects. However, Jest has a larger ecosystem and more community resources.

### 6. Standalone Docker Build

**Decision**: Used Next.js standalone output mode with multi-stage Docker build.

**Trade-off**: Produces a minimal production image (~100MB vs ~1GB), but requires specific configuration and doesn't include development dependencies.

## What I Would Improve With More Time

### High Priority

1. **Reconnection Logic**: Implement automatic WebSocket reconnection with exponential backoff when connection drops.

2. **Error Boundaries**: Add React error boundaries to gracefully handle component failures without crashing the entire app.

3. **Order Book Aggregation**: Group price levels by configurable tick size (e.g., $0.01, $0.10, $1.00) for cleaner visualization.

4. **Performance Optimization**:
   - Memoize components with `React.memo`
   - Use `useMemo` for expensive calculations (spread, max quantity)
   - Consider virtual scrolling for deeper order books

### Medium Priority

5. **Price Charts**: Add a simple price chart showing recent trade history or mid-price movement.

6. **Trade History**: Display recent trades alongside the order book.

7. **Cumulative Depth**: Show cumulative volume at each price level, not just individual level volume.

8. **Keyboard Shortcuts**: Add keyboard navigation for changing pairs and refreshing data.

9. **More Trading Pairs**: Allow searching/filtering from the full list of available pairs.

### Low Priority

10. **Dark/Light Theme Toggle**: Currently only dark theme is supported.

11. **Responsive Design Improvements**: Better mobile experience with swipeable tabs for bids/asks.

12. **Localization**: Support for different number formats and languages.

13. **Backend Proxy**: Add a simple API proxy to handle rate limiting and add caching layer.

14. **E2E Tests**: Add Playwright or Cypress tests for critical user flows.

15. **Accessibility**: Improve screen reader support and keyboard navigation.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Testing**: Vitest + React Testing Library
- **API**: Binance REST & WebSocket API

## Project Structure

```
├── app/
│   ├── page.tsx          # Main page component
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── OrderBook.tsx     # Order book display
│   └── AssetSelector.tsx # Trading pair selector
├── hooks/
│   ├── useOrderBook.ts          # Polling-based hook (legacy)
│   └── useOrderBookWebSocket.ts # WebSocket-based hook
├── lib/
│   └── binance-api.ts    # API client functions
├── types/
│   └── binance.ts        # TypeScript interfaces
├── __tests__/            # Unit tests
├── Dockerfile
└── README.md
```
