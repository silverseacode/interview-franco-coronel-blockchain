export type OrderBookLevel = [string, string]; // [price, quantity]

export interface OrderBookResponse {
  lastUpdateId: number;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
}

export interface Symbol {
  symbol: string;
  status: string;
  baseAsset: string;
  quoteAsset: string;
}

export interface ExchangeInfoResponse {
  symbols: Symbol[];
}

export interface OrderBookData {
  bids: { price: string; quantity: string }[];
  asks: { price: string; quantity: string }[];
  lastUpdateId: number;
}

export interface DepthUpdateEvent {
  e: string; // Event type
  E: number; // Event time
  s: string; // Symbol
  U: number; // First update ID in event
  u: number; // Final update ID in event
  b: [string, string][]; // Bids to update
  a: [string, string][]; // Asks to update
}
