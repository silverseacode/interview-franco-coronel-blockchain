interface AssetSelectorProps {
  symbols: string[];
  selectedSymbol: string;
  onSymbolChange: (symbol: string) => void;
}

export default function AssetSelector({
  symbols,
  selectedSymbol,
  onSymbolChange,
}: AssetSelectorProps) {
  return (
    <div className="mb-6">
      <label htmlFor="asset-selector" className="block text-sm font-medium mb-2">
        Select Trading Pair
      </label>
      <select
        id="asset-selector"
        value={selectedSymbol}
        onChange={(e) => onSymbolChange(e.target.value)}
        className="w-full md:w-64 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        {symbols.map((symbol) => (
          <option key={symbol} value={symbol}>
            {symbol}
          </option>
        ))}
      </select>
    </div>
  );
}
