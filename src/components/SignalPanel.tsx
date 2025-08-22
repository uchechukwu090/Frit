import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  ArrowUpCircle,
  ArrowDownCircle,
  Clock,
  DollarSign,
  AlertTriangle,
  BarChart3,
  Percent,
  RefreshCw,
} from "lucide-react";
import { analyticalModels, TradingSignal } from "@/services/analyticalModels";
import { CandleData } from "@/services/apiService";

interface SignalPanelProps {
  symbol?: string;
  timeframe?: string;
  marketData?: CandleData[];
  isLoading?: boolean;
  accountBalance?: number;
}

const SignalPanel: React.FC<SignalPanelProps> = ({
  symbol = "EURUSD",
  timeframe = "1h",
  marketData = [],
  isLoading = false,
  accountBalance = 10000,
}) => {
  const [signals, setSignals] = useState<TradingSignal | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Analyze market data when it changes
  useEffect(() => {
    if (marketData && marketData.length > 0) {
      analyzeMarketData();
    }
  }, [marketData, accountBalance]);

  const analyzeMarketData = async () => {
    try {
      setIsAnalyzing(true);
      setAnalysisError(null);

      const analysisResult = analyticalModels.analyzeData(
        marketData,
        accountBalance,
      );
      setSignals(analysisResult);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Analysis failed";
      setAnalysisError(errorMessage);
      console.error("Analysis error:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Show loading state
  if (isLoading || isAnalyzing || !signals) {
    return (
      <div className="w-full max-w-md bg-background border rounded-xl shadow-lg">
        <Card>
          <CardContent className="p-8 flex flex-col items-center justify-center space-y-4">
            <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground text-center">
              {isLoading ? "Loading market data..." : "Analyzing signals..."}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error state
  if (analysisError) {
    return (
      <div className="w-full max-w-md bg-background border rounded-xl shadow-lg">
        <Card>
          <CardContent className="p-8 flex flex-col items-center justify-center space-y-4">
            <AlertTriangle className="h-8 w-8 text-red-500" />
            <p className="text-sm text-red-500 text-center font-medium">
              Analysis Error
            </p>
            <p className="text-xs text-muted-foreground text-center">
              {analysisError}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }
  const getTrendColor = (direction: string) => {
    switch (direction) {
      case "bullish":
        return "text-green-500";
      case "bearish":
        return "text-red-500";
      default:
        return "text-yellow-500";
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case "bullish":
        return <ArrowUpCircle className="h-6 w-6 text-green-500" />;
      case "bearish":
        return <ArrowDownCircle className="h-6 w-6 text-red-500" />;
      default:
        return <BarChart3 className="h-6 w-6 text-yellow-500" />;
    }
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) return <Badge className="bg-green-500">High</Badge>;
    if (confidence >= 60)
      return <Badge className="bg-yellow-500">Medium</Badge>;
    return <Badge className="bg-red-500">Low</Badge>;
  };

  return (
    <div className="w-full max-w-md bg-background border rounded-xl shadow-lg">
      <Card>
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <CardTitle className="text-xl font-bold">
              {symbol} - {timeframe}
            </CardTitle>
            {getTrendIcon(signals.trend.direction)}
          </div>
          <p
            className={`text-sm font-medium ${getTrendColor(signals.trend.direction)}`}
          >
            {signals.trend.prediction}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Kalman Filter - Trend Analysis */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold">Trend Analysis</h3>
              <div className="flex items-center space-x-2">
                <span className="text-xs">Confidence:</span>
                {getConfidenceBadge(signals.trend.confidence)}
              </div>
            </div>
            <Progress value={signals.trend.confidence} className="h-2" />
          </div>

          <Separator />

          {/* SMC Validation - Entry Points */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <h3 className="text-sm font-semibold">Entry Point</h3>
              <span className="text-xs">{signals.entry.type}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="font-mono">{signals.entry.price}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs">Confidence:</span>
                {getConfidenceBadge(signals.entry.confidence)}
              </div>
            </div>
          </div>

          <Separator />

          {/* Targets */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Targets</h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs">TP1:</span>
                  <span className="font-mono text-xs text-green-500">
                    {signals.targets.tp1}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs">TP2:</span>
                  <span className="font-mono text-xs text-green-500">
                    {signals.targets.tp2}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs">TP3:</span>
                  <span className="font-mono text-xs text-green-500">
                    {signals.targets.tp3}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs">Stop Loss:</span>
                  <span className="font-mono text-xs text-red-500">
                    {signals.targets.sl}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs">Risk/Reward:</span>
                  <span className="font-mono text-xs">
                    {signals.risk.riskReward}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs">Max Risk:</span>
                  <span className="font-mono text-xs">
                    {signals.risk.maxRisk}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Time Prediction */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <h3 className="text-sm font-semibold">Time Prediction</h3>
              <Badge variant="outline" className="text-xs">
                {signals.time.volatility.toUpperCase()} VOLATILITY
              </Badge>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-primary" />
              <span className="text-sm">{signals.time.estimation}</span>
            </div>
          </div>

          <Separator />

          {/* Kelly Criterion - Risk Management */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Position Sizing</h3>
            <div className="flex items-center space-x-2">
              <Percent className="h-4 w-4 text-primary" />
              <span className="text-sm">{signals.risk.positionSize}</span>
            </div>
          </div>

          <Separator />

          {/* Wavelet Analysis */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Signal Quality</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between">
                  <span className="text-xs">Noise Level:</span>
                  <span className="text-xs">{signals.wavelet.noiseLevel}%</span>
                </div>
                <Progress
                  value={100 - signals.wavelet.noiseLevel}
                  className="h-1.5 mt-1"
                />
              </div>
              <div>
                <div className="flex justify-between">
                  <span className="text-xs">Confluence:</span>
                  <span className="text-xs">
                    {signals.wavelet.confluenceScore}%
                  </span>
                </div>
                <Progress
                  value={signals.wavelet.confluenceScore}
                  className="h-1.5 mt-1"
                />
              </div>
            </div>
          </div>

          {/* Warning/Notes */}
          {signals.trend.confidence < 70 && (
            <div className="mt-4 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-md flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-700 dark:text-yellow-400">
                Signal confidence is below recommended threshold. Consider
                waiting for stronger confirmation.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SignalPanel;
