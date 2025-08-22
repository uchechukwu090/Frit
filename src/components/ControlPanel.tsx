import React, { useState } from "react";
import { Search, ChevronDown, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";

interface ControlPanelProps {
  onSymbolChange?: (symbol: string) => void;
  onTimeframeChange?: (timeframe: string) => void;
  onAnalysisTrigger?: () => void;
  symbols?: string[];
  timeframes?: string[];
  selectedSymbol?: string;
  selectedTimeframe?: string;
}

const ControlPanel = ({
  onSymbolChange = () => {},
  onTimeframeChange = () => {},
  onAnalysisTrigger = () => {},
  symbols = [
    "EURUSD",
    "GBPUSD",
    "USDJPY",
    "AUDUSD",
    "USDCAD",
    "XAUUSD",
    "BTCUSD",
  ],
  timeframes = ["1m", "5m", "15m", "30m", "1h", "4h", "1d", "1w", "2w"],
  selectedSymbol = "EURUSD",
  selectedTimeframe = "1h",
}: ControlPanelProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSymbols = symbols.filter((symbol) =>
    symbol.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="w-full p-4 border-b bg-background flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-4 w-full md:w-auto">
        <div className="relative w-full md:w-64">
          <Input
            placeholder="Search symbol..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </div>

        <Select value={selectedSymbol} onValueChange={onSymbolChange}>
          <SelectTrigger className="w-full md:w-40">
            <SelectValue placeholder="Select symbol" />
          </SelectTrigger>
          <SelectContent>
            {filteredSymbols.map((symbol) => (
              <SelectItem key={symbol} value={symbol}>
                {symbol}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
        <Tabs
          defaultValue={selectedTimeframe}
          onValueChange={onTimeframeChange}
          className="w-full md:w-auto"
        >
          <TabsList className="grid grid-cols-3 md:grid-cols-9 w-full md:w-auto">
            {timeframes.map((timeframe) => (
              <TabsTrigger key={timeframe} value={timeframe}>
                {timeframe}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Button onClick={onAnalysisTrigger} className="w-full md:w-auto">
          <RefreshCw className="mr-2 h-4 w-4" />
          Analyze
        </Button>
      </div>
    </div>
  );
};

export default ControlPanel;
