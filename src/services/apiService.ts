// API Service for fetching financial data from Finnhub and Alpha Vantage

export interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface MarketData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: number;
}

class ApiService {
  private finnhubApiKey: string;
  private alphaVantageApiKey: string;
  private finnhubBaseUrl = "https://finnhub.io/api/v1";
  private alphaVantageBaseUrl = "https://www.alphavantage.co/query";

  constructor() {
    this.finnhubApiKey = import.meta.env.VITE_FINNHUB_API_KEY || "";
    this.alphaVantageApiKey = import.meta.env.VITE_ALPHA_VANTAGE_API_KEY || "";
  }

  // Convert timeframe to Finnhub resolution
  private getResolution(timeframe: string): string {
    const resolutionMap: { [key: string]: string } = {
      "1m": "1",
      "5m": "5",
      "15m": "15",
      "30m": "30",
      "1h": "60",
      "4h": "240",
      "1d": "D",
      "1w": "W",
      "2w": "W",
    };
    return resolutionMap[timeframe] || "D";
  }

  // Convert symbol to Finnhub format
  private formatSymbolForFinnhub(symbol: string): string {
    // Convert forex pairs to Finnhub format
    const forexMap: { [key: string]: string } = {
      EURUSD: "OANDA:EUR_USD",
      GBPUSD: "OANDA:GBP_USD",
      USDJPY: "OANDA:USD_JPY",
      AUDUSD: "OANDA:AUD_USD",
      USDCAD: "OANDA:USD_CAD",
      XAUUSD: "OANDA:XAU_USD",
      BTCUSD: "BINANCE:BTCUSDT",
    };
    return forexMap[symbol] || symbol;
  }

  // Fetch candle data from Finnhub
  async fetchCandleDataFromFinnhub(
    symbol: string,
    timeframe: string,
  ): Promise<CandleData[]> {
    try {
      const formattedSymbol = this.formatSymbolForFinnhub(symbol);
      const resolution = this.getResolution(timeframe);
      const to = Math.floor(Date.now() / 1000);
      const from = to - 30 * 24 * 60 * 60; // 30 days ago

      const url = `${this.finnhubBaseUrl}/stock/candle?symbol=${formattedSymbol}&resolution=${resolution}&from=${from}&to=${to}&token=${this.finnhubApiKey}`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Finnhub API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.s !== "ok" || !data.t) {
        throw new Error("No data available from Finnhub");
      }

      return data.t.map((timestamp: number, index: number) => ({
        time: new Date(timestamp * 1000).toISOString().split("T")[0],
        open: data.o[index],
        high: data.h[index],
        low: data.l[index],
        close: data.c[index],
        volume: data.v ? data.v[index] : undefined,
      }));
    } catch (error) {
      console.error("Finnhub API error:", error);
      throw error;
    }
  }

  // Fetch candle data from Alpha Vantage (backup)
  async fetchCandleDataFromAlphaVantage(
    symbol: string,
    timeframe: string,
  ): Promise<CandleData[]> {
    try {
      // Map timeframes to Alpha Vantage intervals
      const intervalMap: { [key: string]: string } = {
        "1m": "1min",
        "5m": "5min",
        "15m": "15min",
        "30m": "30min",
        "1h": "60min",
        "4h": "60min",
        "1d": "daily",
        "1w": "weekly",
        "2w": "weekly",
      };

      const interval = intervalMap[timeframe] || "daily";
      const functionType = interval.includes("min")
        ? "TIME_SERIES_INTRADAY"
        : interval === "daily"
          ? "TIME_SERIES_DAILY"
          : "TIME_SERIES_WEEKLY";

      let url = `${this.alphaVantageBaseUrl}?function=${functionType}&symbol=${symbol}&apikey=${this.alphaVantageApiKey}`;

      if (interval.includes("min")) {
        url += `&interval=${interval}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Alpha Vantage API error: ${response.status}`);
      }

      const data = await response.json();

      // Find the time series key
      const timeSeriesKey = Object.keys(data).find((key) =>
        key.includes("Time Series"),
      );
      if (!timeSeriesKey || !data[timeSeriesKey]) {
        throw new Error("No time series data available from Alpha Vantage");
      }

      const timeSeries = data[timeSeriesKey];

      return Object.entries(timeSeries)
        .map(([timestamp, values]: [string, any]) => ({
          time: timestamp.split(" ")[0], // Extract date part
          open: parseFloat(values["1. open"]),
          high: parseFloat(values["2. high"]),
          low: parseFloat(values["3. low"]),
          close: parseFloat(values["4. close"]),
          volume: values["5. volume"]
            ? parseInt(values["5. volume"])
            : undefined,
        }))
        .reverse(); // Reverse to get chronological order
    } catch (error) {
      console.error("Alpha Vantage API error:", error);
      throw error;
    }
  }

  // Main method to fetch candle data with fallback
  async fetchCandleData(
    symbol: string,
    timeframe: string,
  ): Promise<CandleData[]> {
    try {
      // Try Finnhub first
      return await this.fetchCandleDataFromFinnhub(symbol, timeframe);
    } catch (error) {
      console.warn("Finnhub failed, trying Alpha Vantage:", error);
      try {
        // Fallback to Alpha Vantage
        return await this.fetchCandleDataFromAlphaVantage(symbol, timeframe);
      } catch (alphaError) {
        console.error("Both APIs failed:", alphaError);
        throw new Error(
          "Failed to fetch data from both Finnhub and Alpha Vantage",
        );
      }
    }
  }

  // Fetch real-time quote
  async fetchQuote(symbol: string): Promise<MarketData> {
    try {
      const formattedSymbol = this.formatSymbolForFinnhub(symbol);
      const url = `${this.finnhubBaseUrl}/quote?symbol=${formattedSymbol}&token=${this.finnhubApiKey}`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Finnhub quote API error: ${response.status}`);
      }

      const data = await response.json();

      return {
        symbol,
        price: data.c || 0,
        change: data.d || 0,
        changePercent: data.dp || 0,
        timestamp: data.t || Date.now(),
      };
    } catch (error) {
      console.error("Failed to fetch quote:", error);
      throw error;
    }
  }
}

export const apiService = new ApiService();
