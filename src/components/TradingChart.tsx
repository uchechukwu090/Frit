import React, { useEffect, useRef, useState } from "react";
import {
  createChart,
  ColorType,
  IChartApi,
  ISeriesApi,
  CandlestickData,
  HistogramData,
} from "lightweight-charts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ZoomIn,
  ZoomOut,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { apiService, CandleData } from "@/services/apiService";

interface TradingChartProps {
  symbol?: string;
  timeframe?: string;
  data?: CandleData[];
  onChartReady?: (chart: IChartApi) => void;
  onDataUpdate?: (data: CandleData[]) => void;
}

const TradingChart = ({
  symbol = "EURUSD",
  timeframe = "1h",
  data = [],
  onChartReady,
  onDataUpdate,
}: TradingChartProps) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chart, setChart] = useState<IChartApi | null>(null);
  const [candleSeries, setCandleSeries] =
    useState<ISeriesApi<"Candlestick"> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<CandleData[]>([]);

  // Fetch real market data
  const fetchMarketData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const marketData = await apiService.fetchCandleData(symbol, timeframe);
      setChartData(marketData);

      if (onDataUpdate) {
        onDataUpdate(marketData);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch market data";
      setError(errorMessage);
      console.error("Error fetching market data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data when symbol or timeframe changes
  useEffect(() => {
    fetchMarketData();
  }, [symbol, timeframe]);

  // Initialize chart
  useEffect(() => {
    if (
      chartContainerRef.current &&
      (chartData.length > 0 || data.length > 0)
    ) {
      const newChart = createChart(chartContainerRef.current, {
        width: chartContainerRef.current.clientWidth,
        height: 500,
        layout: {
          background: { type: ColorType.Solid, color: "#1e1e2e" },
          textColor: "#d9d9d9",
        },
        grid: {
          vertLines: { color: "#2a2a3a" },
          horzLines: { color: "#2a2a3a" },
        },
        timeScale: {
          borderColor: "#2a2a3a",
          timeVisible: true,
          secondsVisible: false,
        },
        crosshair: {
          mode: 0,
          vertLine: {
            color: "#6366f1",
            width: 1,
            style: 1,
            visible: true,
            labelVisible: true,
          },
          horzLine: {
            color: "#6366f1",
            width: 1,
            style: 1,
            visible: true,
            labelVisible: true,
          },
        },
      });

      const newSeries = newChart.addCandlestickSeries({
        upColor: "#22c55e",
        downColor: "#ef4444",
        borderVisible: false,
        wickUpColor: "#22c55e",
        wickDownColor: "#ef4444",
      });

      // Use provided data or fetched data
      const displayData = data.length > 0 ? data : chartData;
      if (displayData.length > 0) {
        // Convert data to CandlestickData format
        const candlestickData: CandlestickData[] = displayData.map(
          (item: CandleData) => ({
            time: item.time,
            open: item.open,
            high: item.high,
            low: item.low,
            close: item.close,
          }),
        );

        newSeries.setData(candlestickData);

        // Add volume series if volume data is available
        if (displayData.some((item) => item.volume)) {
          const volumeSeries = newChart.addHistogramSeries({
            color: "#6366f1",
            priceFormat: {
              type: "volume",
            },
            priceScaleId: "",
            scaleMargins: {
              top: 0.8,
              bottom: 0,
            },
          });

          const volumeData: HistogramData[] = displayData.map(
            (item: CandleData) => ({
              time: item.time,
              value: item.volume || 0,
              color: item.close > item.open ? "#22c55e" : "#ef4444",
            }),
          );

          volumeSeries.setData(volumeData);
        }
      }

      // Handle window resize
      const handleResize = () => {
        if (chartContainerRef.current) {
          newChart.applyOptions({
            width: chartContainerRef.current.clientWidth,
          });
        }
      };

      window.addEventListener("resize", handleResize);

      setChart(newChart);
      setCandleSeries(newSeries);

      if (onChartReady) {
        onChartReady(newChart);
      }

      return () => {
        window.removeEventListener("resize", handleResize);
        newChart.remove();
      };
    }
  }, [chartData, data, onChartReady]);

  // Zoom in function
  const handleZoomIn = () => {
    if (chart) {
      const timeScale = chart.timeScale();
      timeScale.zoom(0.5);
    }
  };

  // Zoom out function
  const handleZoomOut = () => {
    if (chart) {
      const timeScale = chart.timeScale();
      timeScale.zoom(-0.5);
    }
  };

  // Move left function
  const handleMoveLeft = () => {
    if (chart) {
      const timeScale = chart.timeScale();
      timeScale.scrollToPosition(timeScale.scrollPosition() - 10, false);
    }
  };

  // Move right function
  const handleMoveRight = () => {
    if (chart) {
      const timeScale = chart.timeScale();
      timeScale.scrollToPosition(timeScale.scrollPosition() + 10, false);
    }
  };

  // Reset view function
  const handleResetView = () => {
    if (chart) {
      chart.timeScale().fitContent();
    }
  };

  // Refresh data function
  const handleRefreshData = () => {
    fetchMarketData();
  };

  return (
    <Card className="w-full bg-background border-border">
      <CardContent className="p-0">
        <div className="p-4 border-b border-border flex justify-between items-center">
          <div className="font-medium">
            {symbol} - {timeframe}
            {error && (
              <div className="flex items-center mt-1 text-red-500 text-xs">
                <AlertCircle className="h-3 w-3 mr-1" />
                API Error
              </div>
            )}
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={handleMoveLeft}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleZoomIn}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleZoomOut}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleResetView}>
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshData}
              disabled={isLoading}
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </Button>
            <Button variant="outline" size="sm" onClick={handleMoveRight}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
              <div className="flex flex-col items-center space-y-2">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                <p className="text-sm text-muted-foreground">
                  Loading market data...
                </p>
              </div>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
              <div className="flex flex-col items-center space-y-2 text-center p-4">
                <AlertCircle className="h-12 w-12 text-red-500" />
                <p className="text-sm text-red-500 font-medium">
                  Failed to load data
                </p>
                <p className="text-xs text-muted-foreground max-w-md">
                  {error}
                </p>
                <Button onClick={handleRefreshData} size="sm" className="mt-2">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              </div>
            </div>
          )}
          <div
            ref={chartContainerRef}
            className="w-full h-[500px] bg-background"
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default TradingChart;
